const markdownIt = require("markdown-it")({ html: false });

module.exports = function (eleventyConfig) {
  // URL pública: Netlify la inyecta como URL en el build (domínio propio incluido)
  const siteUrl = (process.env.URL || process.env.DEPLOY_PRIME_URL || "http://localhost:8080").replace(/\/$/, "");
  eleventyConfig.addGlobalData("siteUrl", siteUrl);
  eleventyConfig.addGlobalData("adminBasicPassword", process.env.ADMIN_BASIC_PASSWORD || "");

  // Markdown simple para los textos editables desde el panel
  eleventyConfig.addFilter("markdown", (value) => markdownIt.render(String(value || "")));
  eleventyConfig.addFilter("markdownInline", (value) => markdownIt.renderInline(String(value || "")));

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
