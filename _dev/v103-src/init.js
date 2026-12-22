// ===== v103 init: apply the graphics settings once every module is installed, then recompile the materials already on screen
F('init',()=>{try{gfxApply()}catch(e){V103.applyNow()}V103.recompileAll&&V103.recompileAll()});
