// Thin adapter binding pure ESM rv-mods.mjs into awake() scope with live preview support.
const {rigCatalog,rigMoods,rigDims,rigFabrics,terraceThemes,RIG_ALL_MASK,rigRestore,rigById,rigHas,rigOwned,rigStats,rigAct}=rvModsMod;
let rigPreview=null,previewOwner=null;
function activeRig(){
 if(previewOwner!==S)rigPreview=null;
 return rigPreview||S.rig
}
function rigAction(arg,check){
 return rigAct(S,arg,check,{discount,spend})
}
