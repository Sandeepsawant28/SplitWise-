const fs = require('fs');
const bundlePath = 'C:\\Users\\sande\\.gemini\\antigravity-ide\\brain\\507fb41e-a54e-482c-b847-d69c56990e91\\.system_generated\\steps\\235\\content.md';

const content = fs.readFileSync(bundlePath, 'utf8');

// Find all matches for standard css files
const indexCssStart = content.indexOf('/***/ "./src/index.css"');
if (indexCssStart !== -1) {
  console.log('index.css found at position:', indexCssStart);
  console.log(content.substring(indexCssStart, indexCssStart + 2000));
} else {
  console.log('index.css NOT found.');
}

const appCssStart = content.indexOf('/***/ "./src/App.css"');
if (appCssStart !== -1) {
  console.log('app.css found at position:', appCssStart);
  console.log(content.substring(appCssStart, appCssStart + 2000));
} else {
  console.log('app.css NOT found.');
}

// Also check node_modules/css-loader block that contains index.css
const cssLoaderMatch = content.indexOf('!./src/index.css');
if (cssLoaderMatch !== -1) {
  console.log('css-loader index.css reference found at:', cssLoaderMatch);
  console.log(content.substring(cssLoaderMatch - 500, cssLoaderMatch + 2500));
}
