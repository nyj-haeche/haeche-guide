/*
 * 여러 파일로 나뉜 사이트를 다시 "파일 하나"로 합칩니다(선택 사항).
 * 사용법: 이 폴더의 위(사이트 폴더)에서  node scripts/build.js
 * 결과:   dist/해체신고안내_한파일.html  — 인터넷 없이 파일 하나로 전달하거나 보관할 때 씁니다.
 * 평소 수정·게시에는 필요 없습니다. index.html 이 css/·data/·js/ 파일을 직접 불러옵니다.
 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="((?:css)\/[^"]+)">/g, (m, p) => '<style>' + read(p) + '</style>');
html = html.replace(/<script src="((?:js|data)\/[^"]+)"><\/script>/g, (m, p) => '<script>' + read(p) + '</script>');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', '해체신고안내_한파일.html'), html);
console.log('만들었습니다: dist/해체신고안내_한파일.html (' + html.split('\n').length + '줄)');
