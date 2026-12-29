/**
 * Runs in <head> before the first paint, so the right wallpaper and colours show immediately and
 * the welcome screen appears once per visit, on the home page only.
 */
export const preferencesScript = `(function(){var d=document.documentElement;try{
var t=localStorage.getItem('theme'),m=localStorage.getItem('motion');
d.dataset.theme=t==='day'||t==='night'?t:matchMedia('(prefers-color-scheme: dark)').matches?'night':'day';
if(localStorage.getItem('wallpaper')==='terraces')d.dataset.wallpaper='terraces';
if(m==='reduced')d.dataset.motion='reduced';
if(location.pathname!=='/'||sessionStorage.getItem('welcomed'))d.dataset.welcome='skip';
sessionStorage.setItem('welcomed','1');
}catch(e){d.dataset.theme=d.dataset.theme||'day';d.dataset.welcome='skip'}})()`;
