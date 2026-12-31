/* Shared utilities used by the local file tools. */
(function (root) {
  function safeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function fitDimensions(srcWidth, srcHeight, outputWidth, outputHeight, rotation, fit) {
    const quarterTurn = Math.abs(rotation % 180) === 90;
    const targetWidth = quarterTurn ? outputHeight : outputWidth;
    const targetHeight = quarterTurn ? outputWidth : outputHeight;
    if (fit !== 'contain' && fit !== 'cover') return {width: targetWidth, height: targetHeight};
    const scale = fit === 'contain' ? Math.min(targetWidth/srcWidth,targetHeight/srcHeight) : Math.max(targetWidth/srcWidth,targetHeight/srcHeight);
    return {width: srcWidth*scale, height: srcHeight*scale};
  }
  function validateResize(cfg) {
    if (!Number.isInteger(cfg.w) || !Number.isInteger(cfg.h) || cfg.w < 1 || cfg.h < 1 || cfg.w > 8192 || cfg.h > 8192 || cfg.w*cfg.h > 24000000)
      throw new Error('Dimensions trop grandes ou invalides (maximum 8192 px par côté, 24 mégapixels).');
    const count = cfg.split === 'grid' ? cfg.cols*cfg.rows : 1;
    if (cfg.split === 'grid' && (!Number.isInteger(cfg.cols) || !Number.isInteger(cfg.rows) || cfg.cols < 1 || cfg.rows < 1 || count > 100))
      throw new Error('Grille invalide (100 morceaux maximum).');
    if (cfg.fmt === 'image/x-icon' && (cfg.w > 256 || cfg.h > 256))
      throw new Error('Le format ICO accepte au maximum 256 × 256 pixels.');
    if (cfg.w * cfg.h * count > 48000000)
      throw new Error('La grille dépasse 48 mégapixels. Réduisez les dimensions ou le nombre de morceaux.');
  }
  function readConfig(storage, key) {
    try { const data = JSON.parse(storage.getItem(key)); return data && typeof data === 'object' && !Array.isArray(data) ? data : null; } catch { return null; }
  }
  root.ResizerUtils = {safeText, fitDimensions, validateResize, readConfig};
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ResizerUtils;
})(typeof globalThis !== 'undefined' ? globalThis : this);
