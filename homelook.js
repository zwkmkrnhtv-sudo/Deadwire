// How the furniture you build looks: the pieces from furnishings.js.

// The same as in the old buildings, with their back to the edge of the square.
MODELS.plant=[part(lathe([[0,.02],[0,.13],[.02,.15],[.26,.19],[.27,.215],[.34,.22],[.35,.19],[.31,.17]],{n:18,sharp:50}),0x7a4a36,"plain"),part(lathe([[.3,.005],[.31,.175]],{n:14}),0x2f251c,"plain"),
  ...repeat(11,i=>part(POT_LEAF,[0x4c5d38,0x5b6a40,0x6f6b3f][i%3],"plain",[Math.sin(i*2.4)*.05,.3,Math.cos(i*2.4)*.05],[0,i*137,12+(i%4)*15],[.42,.46-.05*(i%3),.42]))];
MODELS.floorlamp0=[tube(0x33393a,.36,.05,.36,0,.03,0),pipe(0x4a4f4c,.045,1.5,0,.78,0),part(lathe([[1.44,.25],[1.45,.26],[1.76,.15],[1.77,.13]],{n:20,sharp:70}),0xb8a878,"cloth"),["ball",0xffd9a0,[.13,.16,.13],[0,1.48,0],[0,0,0],"plain"]];
MODELS.grinder=[...sides.map(s=>timber(0x5b4734,.09,.8,.5,s*.27,.4,0)),timber(0x5b4734,.62,.08,.44,0,.2,0),["tube",0x8d8a80,[.62,.14,.62],[0,.82,0],[0,0,90],"stone"],pipe(0x4a4f4c,.05,.8,0,.82,0,0,0,90),steel(0x4a4f4c,.04,.22,.04,.42,.74,0),timber(0x7d6b57,.14,.05,.05,.48,.64,0),steel(0x59605f,.4,.05,.3,0,1.17,0)];
const FURNISHED={ stove:"stove", fridge:"fridges", basin:"sink", tub:"bath", medchest:"medbox", closet:"wardrobe", floorlamp:"floorlamp0", sofa:"sofa", bookcase:"bookcase", televisor:"tv", potted:"plant", writing:"desk", cabinet:"cabinet", toolwall:"toolRack", lockers:"lockers" };
for (const [kind,model] of Object.entries(FURNISHED)) {
  const back=SETTINGS.pieces[kind].foot[2];
  MODELS["own_"+kind]=MODELS[model].map(([shape,c,size,[x,y,z],...rest])=>[shape,c,size,[x,y,z-back],...rest]);
  PIECE_MODELS[kind]=["own_"+kind];
}
