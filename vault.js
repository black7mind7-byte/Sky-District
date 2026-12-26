import {Gallery} from './sculpt.js?build=150';
import {Firmament} from './firmament.js?build=150';
export class Salon{
 constructor(e){
  const low=e.touch||e.quality<.77;
  this.dome=new Firmament(e.gl,e.program,low);
  this.g=e.arcGallery??new Gallery(e.gl,e.program,low)
 }
}
