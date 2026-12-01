'use strict';
// Where things sit on the typewriter art. Units match the art's size, 1000 wide by 950 tall.
// To use a different picture, replace the files in assets/typewriter/ and adjust these numbers.
const TYPEWRITER={
  width:1000,height:950,
  paper:{x:210,y:14,w:580,h:472},
  key:46,pitch:60,rows:[727,774,821,868],
  space:{y:909,w:380,h:22},
  strike:{x:500,y:497},          // where a typebar hits the paper
  basket:{x:500,y:560,rx:112,ry:68} // where typebars start
};
