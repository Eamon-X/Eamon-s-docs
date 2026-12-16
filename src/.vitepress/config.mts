import { defineConfig } from "vitepress";
import genSidebar from "../scripts/sidebarByDir";
// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Eamon's docs",
  description: "A VitePress Site",
  srcDir: "./docs",
  base: "/Eamon-s-docs/", // 设置base路径以适配GitHub Pages
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: "前端", link: "/" },
      {
        text: "后端",
        items: [
          { text: "Node.js", link: "backEnd/NodeJs" },
          { text: "Golang", link: "backEnd/Golang" },
          { text: "Python", link: "backEnd/Python" },
        ],
      },
      {
        text: "数据库",
        items: [
          { text: "MongoDB", link: "database/MongoDB" },
          { text: "MySQL", link: "database/MySQL" },
        ],
      },
      {
        text: "AI",
        items: [
          { text: "龙虾研习室", link: "AI/ClawLab/index" },
          { text: "知乎", link: "AI/zhihu/index" },
        ],
      },
    ],

    // sidebar: [
    //   {
    //     text: "Examples",
    //     items: [
    //       { text: "Markdown Examples", link: "/markdown-examples" },
    //       { text: "Runtime API Examples", link: "/api-examples" },
    //     ],
    //   },
    // ],
    sidebar: {
      // 路由
      "/backEnd/NodeJs": genSidebar("/backEnd/NodeJs"),
      "/backEnd/Golang": genSidebar("/backEnd/Golang"),
      "/backEnd/Python": genSidebar("/backEnd/Python"),
      "/AI/ClawLab/tutorial": genSidebar("/AI/ClawLab/tutorial"),
      "/database/MongoDB": genSidebar("/database/MongoDB"),
      "/database/MySQL": genSidebar("/database/MySQL"),
      "/database": genSidebar("/database"),
    },

    outline: {
      level: [2, 4],
    },

    // socialLinks: [
    //   { icon: "github", link: "https://github.com/vuejs/vitepress" },
    // ],
  },
});
