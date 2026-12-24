import { API_ORIGIN } from './funcs/shared.js';
import { getUrlParam } from './funcs/utils.js';

const title = document.querySelector('#articleTitle');

const showArticle = async function () {
   const name = getUrlParam('name');
   if (!name) {
      title.textContent = 'مقاله‌ای انتخاب نشده است.';
      return;
   }

   const response = await fetch(`${API_ORIGIN}/v1/articles/${encodeURIComponent(name)}`);
   if (!response.ok) {
      title.textContent = 'این مقاله در دسترس نیست.';
      return;
   }

   const article = await response.json();
   title.textContent = article.title;
   document.title = article.title;
   document.querySelector('#articleMeta').textContent =
      [article.creator?.name, article.createdAt?.slice(0, 10)].filter(Boolean).join(' · ');
   const cover = document.querySelector('#articleCover');
   if (article.cover) {
      cover.src = `${API_ORIGIN}/courses/covers/${encodeURIComponent(article.cover)}`;
      cover.alt = article.title;
      cover.hidden = false;
   }

   const template = document.createElement('template');
   template.innerHTML = article.body;
   const formatting = new Set([
      'P', 'DIV', 'SPAN', 'BR', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE', 'HR',
   ]);
   for (const element of template.content.querySelectorAll('*')) {
      if (!formatting.has(element.tagName)) {
         element.replaceWith(document.createTextNode(element.textContent));
         continue;
      }
      for (const attribute of element.getAttributeNames()) element.removeAttribute(attribute);
   }
   document.querySelector('#articleBody').replaceChildren(template.content);
};

showArticle().catch(() => {
   title.textContent = 'بارگیری مقاله ممکن نشد.';
});
