import sanitizeHtml from 'sanitize-html';

export const sanitizeContent = (htmlContent: string): string => {
  return sanitizeHtml(htmlContent, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'img', 'span', 'div', 'pre', 'code', 'blockquote', 'hr', 'br', 'sub', 'sup'
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      'img': ['src', 'alt', 'title', 'width', 'height', 'loading'],
      'code': ['class'],
      'span': ['class', 'style'],
      'div': ['class'],
      'a': ['href', 'name', 'target', 'rel']
    },
    allowedSchemes: ['http', 'https', 'mailto', 'data'],
    transformTags: {
      'a': sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' })
    }
  });
};

export const sanitizeString = (str: string): string => {
  return sanitizeHtml(str, {
    allowedTags: [],
    allowedAttributes: {}
  }).trim();
};
