(function(root){
const dataset='hasina-begum-book-v1';
function validateReview(value,ids,categories){
 if(!value||value.dataset!==dataset||value.version!==1||!['mother','owner'].includes(value.profile)||!value.entries||Array.isArray(value.entries)||typeof value.entries!=='object')throw Error('Invalid review file or wrong collection');
 for(const [id,entry] of Object.entries(value.entries)){
  if(!ids.has(id)||!entry||typeof entry!=='object'||typeof entry.selected!=='boolean'||typeof entry.reviewed!=='boolean'||!Number.isInteger(entry.category)||entry.category<0||entry.category>=categories||typeof entry.comment!=='string'||entry.comment.length>20000)throw Error('Invalid post or review fields: '+id);
 }
 return value;
}
function mergeEntries(current,incoming){const result={...current};for(const [id,e] of Object.entries(incoming)){if(!result[id]||String(e.updated||'')>=String(result[id].updated||''))result[id]={...e}}return result}
const api={dataset,validateReview,mergeEntries};root.BookCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
