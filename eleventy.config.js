const fs = require("fs");
const path = require("path");
const markdownIt = require("markdown-it")({ html: false });

module.exports = function (eleventyConfig) {
  // URL pública: Netlify la inyecta como URL en el build (domínio propio incluido)
  const siteUrl = (process.env.URL || process.env.DEPLOY_PRIME_URL || "http://localhost:8080").replace(/\/$/, "");
  eleventyConfig.addGlobalData("siteUrl", siteUrl);
  eleventyConfig.addGlobalData("adminBasicPassword", process.env.ADMIN_BASIC_PASSWORD || "");

  // Markdown simple para los textos editables desde el panel
  eleventyConfig.addFilter("markdown", (value) => markdownIt.render(String(value || "")));
  eleventyConfig.addFilter("markdownInline", (value) => markdownIt.renderInline(String(value || "")));

  // Imágenes: el sitio publicado usa WebP (se convierte en cada build con sharp).
  // El original queda en el repo; en _site solo queda la versión .webp (salvo og).
  eleventyConfig.addFilter("webp", (value) => {
    if (!value || typeof value !== "string") return value;
    return /\.(jpe?g|png)$/i.test(value) ? value.replace(/\.(jpe?g|png)$/i, ".webp") : value;
  });

  eleventyConfig.on("eleventy.after", async () => {
    let sharp;
    try {
      sharp = require("sharp");
    } catch {
      return;
    }
    const skip = new Set(["og-portada.png"]); // la preview social queda PNG
    async function walk(dir) {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (/\.(jpe?g|png)$/i.test(entry.name) && !skip.has(entry.name)) {
          const out = full.replace(/\.(jpe?g|png)$/i, ".webp");
          try {
            await sharp(full)
              .resize({ width: 2000, withoutEnlargement: true })
              .webp({ quality: 80 })
              .toFile(out);
            await fs.promises.unlink(full);
          } catch (err) {
            console.warn("WebP sin convertir:", entry.name, err.message);
            try { await fs.promises.unlink(out); } catch {}
          }
        }
      }
    }
    await walk(path.join(__dirname, "_site", "assets"));
  });

  // Archivos estáticos que llegan tal cual al sitio final
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });

  // Etiquetas legibles para las categorías del portfolio
  const categoryLabels = {
    branding: "Branding",
    fotografia: "Fotografía",
    video: "Video",
    ilustracion: "Ilustración",
    redes: "Redes sociales",
  };
  eleventyConfig.addFilter("catLabel", (value) => categoryLabels[value] || value);

  // Colecciones que arma el panel (Decap CMS)
  eleventyConfig.addCollection("works", (api) =>
    api
      .getAllSorted()
      .filter((item) => item.inputPath.includes("/content/works/"))
      .sort((a, b) => (b.data.order || 0) - (a.data.order || 0))
  );

  eleventyConfig.addCollection("brands", (api) =>
    api
      .getAllSorted()
      .filter((item) => item.inputPath.includes("/content/brands/"))
      .sort((a, b) => (a.data.order || 0) - (b.data.order || 0))
  );

  eleventyConfig.addCollection("posts", (api) =>
    api
      .getAllSorted()
      .filter((item) => item.inputPath.includes("/content/posts/"))
      .sort((a, b) => new Date(b.data.date) - new Date(a.data.date))
      .slice(0, 3)
  );

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
