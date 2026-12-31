// How the furniture you build looks: the pieces from furnishings.js.

// The same as in the old buildings, with their back to the edge of the square.
MODELS.floorlamp0=[tube(0x33393a,.36,.05,.36,0,.03,0),pipe(0x4a4f4c,.045,1.5,0,.78,0),["cone",0xb8a878,[.5,.34,.5],[0,1.6,0],[0,0,0],"cloth"],["ball",0xffd9a0,[.13,.16,.13],[0,1.48,0],[0,0,0],"plain"]];
MODELS.grinder=[...sides.map(s=>timber(0x5b4734,.09,.8,.5,s*.27,.4,0)),timber(0x5b4734,.62,.08,.44,0,.2,0),["tube",0x8d8a80,[.62,.14,.62],[0,.82,0],[0,0,90],"stone"],pipe(0x4a4f4c,.05,.8,0,.82,0,0,0,90),steel(0x4a4f4c,.04,.22,.04,.42,.74,0),timber(0x7d6b57,.14,.05,.05,.48,.64,0),steel(0x59605f,.4,.05,.3,0,1.17,0)];
const FURNISHED={ stove:"stove", fridge:"fridges", basin:"sink", tub:"bath", medchest:"medbox", closet:"wardrobe", floorlamp:"floorlamp0", sofa:"sofa", bookcase:"bookcase", televisor:"tv", potted:"plant", writing:"desk", cabinet:"cabinet", toolwall:"toolRack", lockers:"lockers" };
for (const [kind,model] of Object.entries(FURNISHED)) {
  const back=SETTINGS.pieces[kind].foot[2];
  MODELS["own_"+kind]=MODELS[model].map(([shape,c,size,[x,y,z],...rest])=>[shape,c,size,[x,y,z-back],...rest]);
  PIECE_MODELS[kind]=["own_"+kind];
}
