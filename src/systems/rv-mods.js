// Thin adapter binding pure ESM rv-mods.mjs into awake() scope with live preview support.
const {rigCatalog,rigMoods,rigDims,rigFabrics,terraceThemes,RIG_ALL_MASK,rigRestore,rigById,rigHas,rigOwned,rigStats,rigAct}=rvModsMod;
const winterRates=()=>({offers,recipe:pantry.stew[1],discount,menu:rvModsMod.winterMenu(pantry)});
let rigPreview=null,previewOwner=null;
function activeRig(){
 if(previewOwner!==S)rigPreview=null;
 return rigPreview||S.rig
}
// Scoped to one person lying in one trip. A different trip or viewpoint
// drops the overlay; no snapshot of the rest of the vehicle is restored.
let bedLook=null;
function bedView(){
 if(!bedLook)return null;
 if(bedLook.owner!==S||player!=='bed'||S.travel||rigPreview){bedLook=null;return null}
 return bedLook.preset
}
function rigAction(arg,check){
 return rigAct(S,arg,check,{discount,spend})
}
