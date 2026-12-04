// Elige el recorrido según la interfaz publicada: web/ (relanzamiento) o src/ (versión anterior).
const config=require('../config/site.json');
require(config.ui==='v2'?'./smoke-v2.cjs':'./smoke-v16.cjs');
