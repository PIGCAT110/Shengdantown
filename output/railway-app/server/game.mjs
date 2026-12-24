import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
var B1=Object.create;var sl=Object.defineProperty;var V1=Object.getOwnPropertyDescriptor;var G1=Object.getOwnPropertyNames;var H1=Object.getPrototypeOf,W1=Object.prototype.hasOwnProperty;var he=(n=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(n,{get:(e,t)=>(typeof require<"u"?require:e)[t]}):n)(function(n){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+n+'" is not supported')});var Z=(n,e)=>()=>(n&&(e=n(n=0)),e);var tt=(n,e)=>()=>(e||n((e={exports:{}}).exports,e),e.exports),Ht=(n,e)=>{for(var t in e)sl(n,t,{get:e[t],enumerable:!0})},X1=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of G1(e))!W1.call(n,s)&&s!==t&&sl(n,s,{get:()=>e[s],enumerable:!(i=V1(e,s))||i.enumerable});return n};var un=(n,e,t)=>(t=n!=null?B1(H1(n)):{},X1(e||!n||!n.__esModule?sl(t,"default",{value:n,enumerable:!0}):t,n));var Wt=tt((U3,Uu)=>{"use strict";var Lu=["nodebuffer","arraybuffer","fragments"],Du=typeof Blob<"u";Du&&Lu.push("blob");Uu.exports={BINARY_TYPES:Lu,CLOSE_TIMEOUT:3e4,EMPTY_BUFFER:Buffer.alloc(0),GUID:"258EAFA5-E914-47DA-95CA-C5AB0DC85B11",hasBlob:Du,kForOnEventAttribute:Symbol("kIsForOnEventAttribute"),kListener:Symbol("kListener"),kStatusCode:Symbol("status-code"),kWebSocket:Symbol("websocket"),NOOP:()=>{}}});var us=tt((z3,Wr)=>{"use strict";var{websocketMask:zu,websocketUnmask:q1}=he("http"),{types:{isAnyArrayBuffer:Y1}}=he("util"),{EMPTY_BUFFER:Nu}=Wt(),Hr=Buffer[Symbol.species];function j1(n,e){if(n.length===0)return Nu;if(n.length===1)return n[0];let t=Buffer.allocUnsafe(e),i=0;for(let s=0;s<n.length;s++){let r=n[s];t.set(r,i),i+=r.length}return i<e?new Hr(t.buffer,t.byteOffset,i):t}function Z1(n,e){if(n.length===0)return Nu;if(n.length===1){let s=n[0];if(s.length===s.buffer.byteLength)return s;let r=Buffer.allocUnsafeSlow(s.length);return r.set(s),r}let t=Buffer.allocUnsafeSlow(e),i=0;for(let s=0;s<n.length;s++){let r=n[s];t.set(r,i),i+=r.length}return i<e?new Hr(t.buffer,t.byteOffset,i):t}function Fu(n,e,t,i,s){for(let r=0;r<s;r++)t[i+r]=n[r]^e[r&3]}function Ou(n,e){for(let t=0;t<n.length;t++)n[t]^=e[t&3]}function $1(n){return n.length===n.buffer.byteLength?n.buffer:n.buffer.slice(n.byteOffset,n.byteOffset+n.length)}function rl(n){if(rl.readOnly=!0,Buffer.isBuffer(n))return n;let e;return Y1(n)?e=new Hr(n):ArrayBuffer.isView(n)?e=new Hr(n.buffer,n.byteOffset,n.byteLength):(e=Buffer.from(n),rl.readOnly=!1),e}Wr.exports={concat:j1,concatSlow:Z1,mask:Fu,toArrayBuffer:$1,toBuffer:rl,unmask:Ou};zu&&(Wr.exports.mask=function(n,e,t,i,s){s<24?Fu(n,e,t,i,s):zu(n,e,t,i,s)},Wr.exports.unmask=function(n,e){n.length<24?Ou(n,e):q1(n,e)})});var Gu=tt((N3,Vu)=>{"use strict";var Bu=Symbol("kDone"),ol=Symbol("kRun"),al=class{constructor(e){this[Bu]=()=>{this.pending--,this[ol]()},this.concurrency=e||1/0,this.jobs=[],this.pending=0}add(e){this.jobs.push(e),this[ol]()}[ol](){if(this.pending!==this.concurrency&&this.jobs.length){let e=this.jobs.shift();this.pending++,e(this[Bu])}}};Vu.exports=al});var pi=tt((F3,qu)=>{"use strict";var hs=he("zlib"),ll=us(),J1=Gu(),{kStatusCode:Wu}=Wt(),K1=Buffer[Symbol.species],Q1=Buffer.from([0,0,255,255]),qr=Symbol("permessage-deflate"),Xt=Symbol("total-length"),hi=Symbol("callback"),hn=Symbol("buffers"),di=Symbol("error"),Hu=/^(?:[89]|1[0-5])$/,Xr,cl=class{constructor(e){if(this._options=e||{},this._threshold=this._options.threshold!==void 0?this._options.threshold:1024,this._maxPayload=this._options.maxPayload|0,this._isServer=!!this._options.isServer,this._deflate=null,this._inflate=null,this.params=null,!Xr){let t=this._options.concurrencyLimit!==void 0?this._options.concurrencyLimit:10;Xr=new J1(t)}}static get extensionName(){return"permessage-deflate"}offer(){let e={};return this._options.serverNoContextTakeover&&(e.server_no_context_takeover=!0),this._options.clientNoContextTakeover&&(e.client_no_context_takeover=!0),this._options.serverMaxWindowBits&&(e.server_max_window_bits=this._options.serverMaxWindowBits),this._options.clientMaxWindowBits?e.client_max_window_bits=this._options.clientMaxWindowBits:this._options.clientMaxWindowBits==null&&(e.client_max_window_bits=!0),e}accept(e){return e=this.normalizeParams(e),this.params=this._isServer?this.acceptAsServer(e):this.acceptAsClient(e),this.params}cleanup(){if(this._inflate&&(this._inflate.close(),this._inflate=null),this._deflate){let e=this._deflate[hi];this._deflate.close(),this._deflate=null,e&&e(new Error("The deflate stream was closed while data was being processed"))}}acceptAsServer(e){let t=this._options,i=e.find(s=>!(t.serverNoContextTakeover===!1&&s.server_no_context_takeover||s.server_max_window_bits&&(t.serverMaxWindowBits===!1||typeof t.serverMaxWindowBits=="number"&&t.serverMaxWindowBits>s.server_max_window_bits)||typeof t.clientMaxWindowBits=="number"&&(typeof s.client_max_window_bits=="number"?t.clientMaxWindowBits>s.client_max_window_bits:!s.client_max_window_bits)));if(!i)throw new Error("None of the extension offers can be accepted");return t.serverNoContextTakeover&&(i.server_no_context_takeover=!0),t.clientNoContextTakeover&&(i.client_no_context_takeover=!0),typeof t.serverMaxWindowBits=="number"&&(i.server_max_window_bits=t.serverMaxWindowBits),typeof t.clientMaxWindowBits=="number"?i.client_max_window_bits=t.clientMaxWindowBits:(i.client_max_window_bits===!0||t.clientMaxWindowBits===!1)&&delete i.client_max_window_bits,i}acceptAsClient(e){let t=e[0];if(this._options.clientNoContextTakeover===!1&&t.client_no_context_takeover)throw new Error('Unexpected parameter "client_no_context_takeover"');if(!t.client_max_window_bits)typeof this._options.clientMaxWindowBits=="number"&&(t.client_max_window_bits=this._options.clientMaxWindowBits);else if(this._options.clientMaxWindowBits===!1||typeof this._options.clientMaxWindowBits=="number"&&t.client_max_window_bits>this._options.clientMaxWindowBits)throw new Error('Unexpected or invalid parameter "client_max_window_bits"');return t}normalizeParams(e){return e.forEach(t=>{Object.keys(t).forEach(i=>{let s=t[i];if(s.length>1)throw new Error(`Parameter "${i}" must have only a single value`);if(s=s[0],i==="client_max_window_bits"){if(s!==!0){if(!Hu.test(s))throw new TypeError(`Invalid value for parameter "${i}": ${s}`);s=+s}else if(!this._isServer)throw new TypeError(`Invalid value for parameter "${i}": ${s}`)}else if(i==="server_max_window_bits"){if(!Hu.test(s))throw new TypeError(`Invalid value for parameter "${i}": ${s}`);s=+s}else if(i==="client_no_context_takeover"||i==="server_no_context_takeover"){if(s!==!0)throw new TypeError(`Invalid value for parameter "${i}": ${s}`)}else throw new Error(`Unknown parameter "${i}"`);t[i]=s})}),e}decompress(e,t,i){Xr.add(s=>{this._decompress(e,t,(r,o)=>{s(),i(r,o)})})}compress(e,t,i){Xr.add(s=>{this._compress(e,t,(r,o)=>{s(),i(r,o)})})}_decompress(e,t,i){let s=this._isServer?"client":"server";if(!this._inflate){let r=`${s}_max_window_bits`,o=typeof this.params[r]!="number"?hs.Z_DEFAULT_WINDOWBITS:this.params[r];this._inflate=hs.createInflateRaw({...this._options.zlibInflateOptions,windowBits:o}),this._inflate[qr]=this,this._inflate[Xt]=0,this._inflate[hn]=[],this._inflate.on("error",tg),this._inflate.on("data",Xu)}this._inflate[hi]=i,this._inflate.write(e),t&&this._inflate.write(Q1),this._inflate.flush(()=>{let r=this._inflate[di];if(r){this._inflate.close(),this._inflate=null,i(r);return}let a=(t?ll.concat:ll.concatSlow)(this._inflate[hn],this._inflate[Xt]);this._inflate._readableState.endEmitted?(this._inflate.close(),this._inflate=null):(this._inflate[Xt]=0,this._inflate[hn]=[],t&&this.params[`${s}_no_context_takeover`]&&this._inflate.reset()),i(null,a)})}_compress(e,t,i){let s=this._isServer?"server":"client";if(!this._deflate){let r=`${s}_max_window_bits`,o=typeof this.params[r]!="number"?hs.Z_DEFAULT_WINDOWBITS:this.params[r];this._deflate=hs.createDeflateRaw({...this._options.zlibDeflateOptions,windowBits:o}),this._deflate[Xt]=0,this._deflate[hn]=[],this._deflate.on("data",eg)}this._deflate[hi]=i,this._deflate.write(e),this._deflate.flush(hs.Z_SYNC_FLUSH,()=>{if(!this._deflate)return;let r=ll.concat(this._deflate[hn],this._deflate[Xt]);t&&(r=new K1(r.buffer,r.byteOffset,r.length-4)),this._deflate[hi]=null,this._deflate[Xt]=0,this._deflate[hn]=[],t&&this.params[`${s}_no_context_takeover`]&&this._deflate.reset(),i(null,r)})}};qu.exports=cl;function eg(n){this[hn].push(n),this[Xt]+=n.length}function Xu(n){if(this[Xt]+=n.length,this[qr]._maxPayload<1||this[Xt]<=this[qr]._maxPayload){this[hn].push(n);return}this[di]=new RangeError("Max payload size exceeded"),this[di].code="WS_ERR_UNSUPPORTED_MESSAGE_LENGTH",this[di][Wu]=1009,this.removeListener("data",Xu),this.reset()}function tg(n){if(this[qr]._inflate=null,this[di]){this[hi](this[di]);return}n[Wu]=1007,this[hi](n)}});var mi=tt((O3,fl)=>{"use strict";var{isUtf8:Yu}=he("buffer"),{hasBlob:ng}=Wt(),ig=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,1,1,1,0,0,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1,0];function sg(n){return n>=1e3&&n<=1014&&n!==1004&&n!==1005&&n!==1006||n>=3e3&&n<=4999}function ju(n){let e=n.length,t=0;for(;t<e;)if((n[t]&128)===0)t++;else if((n[t]&224)===192){if(t+1===e||(n[t+1]&192)!==128||(n[t]&254)===192)return!1;t+=2}else if((n[t]&240)===224){if(t+2>=e||(n[t+1]&192)!==128||(n[t+2]&192)!==128||n[t]===224&&(n[t+1]&224)===128||n[t]===237&&(n[t+1]&224)===160)return!1;t+=3}else if((n[t]&248)===240){if(t+3>=e||(n[t+1]&192)!==128||(n[t+2]&192)!==128||(n[t+3]&192)!==128||n[t]===240&&(n[t+1]&240)===128||n[t]===244&&n[t+1]>143||n[t]>244)return!1;t+=4}else return!1;return!0}function rg(n){return ng&&typeof n=="object"&&typeof n.arrayBuffer=="function"&&typeof n.type=="string"&&typeof n.stream=="function"&&(n[Symbol.toStringTag]==="Blob"||n[Symbol.toStringTag]==="File")}fl.exports={isBlob:rg,isValidStatusCode:sg,isValidUTF8:ju,tokenChars:ig};Yu&&(fl.exports.isValidUTF8=function(n){return n.length<24?ju(n):Yu(n)})});var pl=tt((B3,th)=>{"use strict";var{Writable:og}=he("stream"),Zu=pi(),{BINARY_TYPES:ag,EMPTY_BUFFER:$u,kStatusCode:lg,kWebSocket:cg}=Wt(),{concat:ul,toArrayBuffer:fg,unmask:ug}=us(),{isValidStatusCode:hg,isValidUTF8:Ju}=mi(),ds=Buffer[Symbol.species],ht=0,Ku=1,Qu=2,eh=3,gi=4,hl=5,Yr=6,dl=class extends og{constructor(e={}){super(),this._allowSynchronousEvents=e.allowSynchronousEvents!==void 0?e.allowSynchronousEvents:!0,this._binaryType=e.binaryType||ag[0],this._extensions=e.extensions||{},this._isServer=!!e.isServer,this._maxBufferedChunks=e.maxBufferedChunks|0,this._maxFragments=e.maxFragments|0,this._maxPayload=e.maxPayload|0,this._skipUTF8Validation=!!e.skipUTF8Validation,this[cg]=void 0,this._bufferedBytes=0,this._buffers=[],this._compressed=!1,this._payloadLength=0,this._mask=void 0,this._fragmented=0,this._masked=!1,this._fin=!1,this._opcode=0,this._totalPayloadLength=0,this._messageLength=0,this._numFragments=0,this._fragments=[],this._errored=!1,this._loop=!1,this._state=ht}_write(e,t,i){if(this._errored||this._opcode===8&&this._state===ht){i();return}if(this._maxBufferedChunks>0&&this._buffers.length>=this._maxBufferedChunks){i(this.createError(RangeError,"Too many buffered chunks",!1,1008,"WS_ERR_TOO_MANY_BUFFERED_PARTS"));return}this._bufferedBytes+=e.length,this._buffers.push(e),this.startLoop(i)}consume(e){if(this._bufferedBytes-=e,e===this._buffers[0].length){let i=this._buffers.shift();if(!this._fin&&!this._compressed&&this._state===gi&&i.length!==i.buffer.byteLength){let s=Buffer.allocUnsafeSlow(e);return s.set(i),s}return i}if(e<this._buffers[0].length){let i=this._buffers[0];if(this._buffers[0]=new ds(i.buffer,i.byteOffset+e,i.length-e),!this._fin&&!this._compressed&&this._state===gi){let s=Buffer.allocUnsafeSlow(e);return s.set(new Uint8Array(i.buffer,i.byteOffset,e)),s}return new ds(i.buffer,i.byteOffset,e)}let t;!this._fin&&!this._compressed&&this._state===gi?t=Buffer.allocUnsafeSlow(e):t=Buffer.allocUnsafe(e);do{let i=this._buffers[0],s=t.length-e;e>=i.length?t.set(this._buffers.shift(),s):(t.set(new Uint8Array(i.buffer,i.byteOffset,e),s),this._buffers[0]=new ds(i.buffer,i.byteOffset+e,i.length-e)),e-=i.length}while(e>0);return t}startLoop(e){this._loop=!0;do switch(this._state){case ht:this.getInfo(e);break;case Ku:this.getPayloadLength16(e);break;case Qu:this.getPayloadLength64(e);break;case eh:this.getMask();break;case gi:this.getData(e);break;case hl:case Yr:this._loop=!1;return}while(this._loop);this._errored||e()}getInfo(e){if(this._bufferedBytes<2){this._loop=!1;return}let t=this._buffers[0];if(t.length>2?(this._bufferedBytes-=2,this._buffers[0]=new ds(t.buffer,t.byteOffset+2,t.length-2)):t=this.consume(2),(t[0]&48)!==0){let s=this.createError(RangeError,"RSV2 and RSV3 must be clear",!0,1002,"WS_ERR_UNEXPECTED_RSV_2_3");e(s);return}let i=(t[0]&64)===64;if(i&&!this._extensions[Zu.extensionName]){let s=this.createError(RangeError,"RSV1 must be clear",!0,1002,"WS_ERR_UNEXPECTED_RSV_1");e(s);return}if(this._fin=(t[0]&128)===128,this._opcode=t[0]&15,this._payloadLength=t[1]&127,this._opcode===0){if(i){let s=this.createError(RangeError,"RSV1 must be clear",!0,1002,"WS_ERR_UNEXPECTED_RSV_1");e(s);return}if(!this._fragmented){let s=this.createError(RangeError,"invalid opcode 0",!0,1002,"WS_ERR_INVALID_OPCODE");e(s);return}this._opcode=this._fragmented}else if(this._opcode===1||this._opcode===2){if(this._fragmented){let s=this.createError(RangeError,`invalid opcode ${this._opcode}`,!0,1002,"WS_ERR_INVALID_OPCODE");e(s);return}this._compressed=i}else if(this._opcode>7&&this._opcode<11){if(!this._fin){let s=this.createError(RangeError,"FIN must be set",!0,1002,"WS_ERR_EXPECTED_FIN");e(s);return}if(i){let s=this.createError(RangeError,"RSV1 must be clear",!0,1002,"WS_ERR_UNEXPECTED_RSV_1");e(s);return}if(this._payloadLength>125||this._opcode===8&&this._payloadLength===1){let s=this.createError(RangeError,`invalid payload length ${this._payloadLength}`,!0,1002,"WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH");e(s);return}}else{let s=this.createError(RangeError,`invalid opcode ${this._opcode}`,!0,1002,"WS_ERR_INVALID_OPCODE");e(s);return}if(!this._fin&&!this._fragmented&&(this._fragmented=this._opcode),this._masked=(t[1]&128)===128,this._isServer){if(!this._masked){let s=this.createError(RangeError,"MASK must be set",!0,1002,"WS_ERR_EXPECTED_MASK");e(s);return}}else if(this._masked){let s=this.createError(RangeError,"MASK must be clear",!0,1002,"WS_ERR_UNEXPECTED_MASK");e(s);return}this._payloadLength===126?this._state=Ku:this._payloadLength===127?this._state=Qu:this.haveLength(e)}getPayloadLength16(e){if(this._bufferedBytes<2){this._loop=!1;return}this._payloadLength=this.consume(2).readUInt16BE(0),this.haveLength(e)}getPayloadLength64(e){if(this._bufferedBytes<8){this._loop=!1;return}let t=this.consume(8),i=t.readUInt32BE(0);if(i>Math.pow(2,21)-1){let s=this.createError(RangeError,"Unsupported WebSocket frame: payload length > 2^53 - 1",!1,1009,"WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH");e(s);return}this._payloadLength=i*Math.pow(2,32)+t.readUInt32BE(4),this.haveLength(e)}haveLength(e){if(this._payloadLength&&this._opcode<8&&(this._totalPayloadLength+=this._payloadLength,this._totalPayloadLength>this._maxPayload&&this._maxPayload>0)){let t=this.createError(RangeError,"Max payload size exceeded",!1,1009,"WS_ERR_UNSUPPORTED_MESSAGE_LENGTH");e(t);return}this._masked?this._state=eh:this._state=gi}getMask(){if(this._bufferedBytes<4){this._loop=!1;return}this._mask=this.consume(4),this._state=gi}getData(e){let t=$u;if(this._payloadLength){if(this._bufferedBytes<this._payloadLength){this._loop=!1;return}t=this.consume(this._payloadLength),this._masked&&(this._mask[0]|this._mask[1]|this._mask[2]|this._mask[3])!==0&&ug(t,this._mask)}if(this._mask=void 0,this._opcode>7){this.controlMessage(t,e);return}if(this._maxFragments>0&&++this._numFragments>this._maxFragments){let i=this.createError(RangeError,"Too many message fragments",!1,1008,"WS_ERR_TOO_MANY_BUFFERED_PARTS");e(i);return}if(this._compressed){this._state=hl,this.decompress(t,e);return}t.length&&(this._messageLength=this._totalPayloadLength,this._fragments.push(t)),this.dataMessage(e)}decompress(e,t){this._extensions[Zu.extensionName].decompress(e,this._fin,(s,r)=>{if(s)return t(s);if(r.length){if(this._messageLength+=r.length,this._messageLength>this._maxPayload&&this._maxPayload>0){let o=this.createError(RangeError,"Max payload size exceeded",!1,1009,"WS_ERR_UNSUPPORTED_MESSAGE_LENGTH");t(o);return}this._fragments.push(r)}this.dataMessage(t),this._state===ht&&this.startLoop(t)})}dataMessage(e){if(!this._fin){this._state=ht;return}let t=this._messageLength,i=this._fragments;if(this._totalPayloadLength=0,this._messageLength=0,this._fragmented=0,this._numFragments=0,this._fragments=[],this._opcode===2){let s;this._binaryType==="nodebuffer"?s=ul(i,t):this._binaryType==="arraybuffer"?s=fg(ul(i,t)):this._binaryType==="blob"?s=new Blob(i):s=i,this._allowSynchronousEvents?(this.emit("message",s,!0),this._state=ht):(this._state=Yr,setImmediate(()=>{this.emit("message",s,!0),this._state=ht,this.startLoop(e)}))}else{let s=ul(i,t);if(!this._skipUTF8Validation&&!Ju(s)){let r=this.createError(Error,"invalid UTF-8 sequence",!0,1007,"WS_ERR_INVALID_UTF8");e(r);return}this._state===hl||this._allowSynchronousEvents?(this.emit("message",s,!1),this._state=ht):(this._state=Yr,setImmediate(()=>{this.emit("message",s,!1),this._state=ht,this.startLoop(e)}))}}controlMessage(e,t){if(this._opcode===8){if(e.length===0)this._loop=!1,this.emit("conclude",1005,$u),this.end();else{let i=e.readUInt16BE(0);if(!hg(i)){let r=this.createError(RangeError,`invalid status code ${i}`,!0,1002,"WS_ERR_INVALID_CLOSE_CODE");t(r);return}let s=new ds(e.buffer,e.byteOffset+2,e.length-2);if(!this._skipUTF8Validation&&!Ju(s)){let r=this.createError(Error,"invalid UTF-8 sequence",!0,1007,"WS_ERR_INVALID_UTF8");t(r);return}this._loop=!1,this.emit("conclude",i,s),this.end()}this._state=ht;return}this._allowSynchronousEvents?(this.emit(this._opcode===9?"ping":"pong",e),this._state=ht):(this._state=Yr,setImmediate(()=>{this.emit(this._opcode===9?"ping":"pong",e),this._state=ht,this.startLoop(t)}))}createError(e,t,i,s,r){this._loop=!1,this._errored=!0;let o=new e(i?`Invalid WebSocket frame: ${t}`:t);return Error.captureStackTrace(o,this.createError),o.code=r,o[lg]=s,o}};th.exports=dl});var xl=tt((G3,sh)=>{"use strict";var{Duplex:V3}=he("stream"),{randomFillSync:dg}=he("crypto"),{types:{isUint8Array:pg}}=he("util"),nh=pi(),{EMPTY_BUFFER:mg,kWebSocket:gg,NOOP:xg}=Wt(),{isBlob:xi,isValidStatusCode:yg}=mi(),{mask:ih,toBuffer:On}=us(),dt=Symbol("kByteLength"),_g=Buffer.alloc(4),jr=8*1024,Bn,yi=jr,Tt=0,vg=1,bg=2,ml=class n{constructor(e,t,i){this._extensions=t||{},i&&(this._generateMask=i,this._maskBuffer=Buffer.alloc(4)),this._socket=e,this._firstFragment=!0,this._compress=!1,this._bufferedBytes=0,this._queue=[],this._state=Tt,this.onerror=xg,this[gg]=void 0}static frame(e,t){let i,s=!1,r=2,o=!1;t.mask&&(i=t.maskBuffer||_g,t.generateMask?t.generateMask(i):(yi===jr&&(Bn===void 0&&(Bn=Buffer.alloc(jr)),dg(Bn,0,jr),yi=0),i[0]=Bn[yi++],i[1]=Bn[yi++],i[2]=Bn[yi++],i[3]=Bn[yi++]),o=(i[0]|i[1]|i[2]|i[3])===0,r=6);let a;typeof e=="string"?(!t.mask||o)&&t[dt]!==void 0?a=t[dt]:(e=Buffer.from(e),a=e.length):(a=e.length,s=t.mask&&t.readOnly&&!o);let c=a;a>=65536?(r+=8,c=127):a>125&&(r+=2,c=126);let l=Buffer.allocUnsafe(s?a+r:r);return l[0]=t.fin?t.opcode|128:t.opcode,t.rsv1&&(l[0]|=64),l[1]=c,c===126?l.writeUInt16BE(a,2):c===127&&(l[2]=l[3]=0,l.writeUIntBE(a,4,6)),t.mask?(l[1]|=128,l[r-4]=i[0],l[r-3]=i[1],l[r-2]=i[2],l[r-1]=i[3],a?o?[l,e]:s?(ih(e,i,l,r,a),[l]):(ih(e,i,e,0,a),[l,e]):[l]):a?[l,e]:[l]}close(e,t,i,s){let r;if(e===void 0)r=mg;else{if(typeof e!="number"||!yg(e))throw new TypeError("First argument must be a valid error code number");if(t===void 0||!t.length)r=Buffer.allocUnsafe(2),r.writeUInt16BE(e,0);else{let a=Buffer.byteLength(t);if(a>123)throw new RangeError("The message must not be greater than 123 bytes");if(r=Buffer.allocUnsafe(2+a),r.writeUInt16BE(e,0),typeof t=="string")r.write(t,2);else if(pg(t))r.set(t,2);else throw new TypeError("Second argument must be a string or a Uint8Array")}}let o={[dt]:r.length,fin:!0,generateMask:this._generateMask,mask:i,maskBuffer:this._maskBuffer,opcode:8,readOnly:!1,rsv1:!1};this._state!==Tt?this.enqueue([this.dispatch,r,!1,o,s]):this.sendFrame(n.frame(r,o),s)}ping(e,t,i){let s,r;if(typeof e=="string"?(s=Buffer.byteLength(e),r=!1):xi(e)?(s=e.size,r=!1):(e=On(e),s=e.length,r=On.readOnly),s>125)throw new RangeError("The data size must not be greater than 125 bytes");let o={[dt]:s,fin:!0,generateMask:this._generateMask,mask:t,maskBuffer:this._maskBuffer,opcode:9,readOnly:r,rsv1:!1};xi(e)?this._state!==Tt?this.enqueue([this.getBlobData,e,!1,o,i]):this.getBlobData(e,!1,o,i):this._state!==Tt?this.enqueue([this.dispatch,e,!1,o,i]):this.sendFrame(n.frame(e,o),i)}pong(e,t,i){let s,r;if(typeof e=="string"?(s=Buffer.byteLength(e),r=!1):xi(e)?(s=e.size,r=!1):(e=On(e),s=e.length,r=On.readOnly),s>125)throw new RangeError("The data size must not be greater than 125 bytes");let o={[dt]:s,fin:!0,generateMask:this._generateMask,mask:t,maskBuffer:this._maskBuffer,opcode:10,readOnly:r,rsv1:!1};xi(e)?this._state!==Tt?this.enqueue([this.getBlobData,e,!1,o,i]):this.getBlobData(e,!1,o,i):this._state!==Tt?this.enqueue([this.dispatch,e,!1,o,i]):this.sendFrame(n.frame(e,o),i)}send(e,t,i){let s=this._extensions[nh.extensionName],r=t.binary?2:1,o=t.compress,a,c;typeof e=="string"?(a=Buffer.byteLength(e),c=!1):xi(e)?(a=e.size,c=!1):(e=On(e),a=e.length,c=On.readOnly),this._firstFragment?(this._firstFragment=!1,o&&s&&s.params[s._isServer?"server_no_context_takeover":"client_no_context_takeover"]&&(o=a>=s._threshold),this._compress=o):(o=!1,r=0),t.fin&&(this._firstFragment=!0);let l={[dt]:a,fin:t.fin,generateMask:this._generateMask,mask:t.mask,maskBuffer:this._maskBuffer,opcode:r,readOnly:c,rsv1:o};xi(e)?this._state!==Tt?this.enqueue([this.getBlobData,e,this._compress,l,i]):this.getBlobData(e,this._compress,l,i):this._state!==Tt?this.enqueue([this.dispatch,e,this._compress,l,i]):this.dispatch(e,this._compress,l,i)}getBlobData(e,t,i,s){this._bufferedBytes+=i[dt],this._state=bg,e.arrayBuffer().then(r=>{if(this._socket.destroyed){let a=new Error("The socket was closed while the blob was being read");process.nextTick(gl,this,a,s);return}this._bufferedBytes-=i[dt];let o=On(r);t?this.dispatch(o,t,i,s):(this._state=Tt,this.sendFrame(n.frame(o,i),s),this.dequeue())}).catch(r=>{process.nextTick(Mg,this,r,s)})}dispatch(e,t,i,s){if(!t){this.sendFrame(n.frame(e,i),s);return}let r=this._extensions[nh.extensionName];this._bufferedBytes+=i[dt],this._state=vg,r.compress(e,i.fin,(o,a)=>{if(this._socket.destroyed){let c=new Error("The socket was closed while data was being compressed");gl(this,c,s);return}this._bufferedBytes-=i[dt],this._state=Tt,i.readOnly=!1,this.sendFrame(n.frame(a,i),s),this.dequeue()})}dequeue(){for(;this._state===Tt&&this._queue.length;){let e=this._queue.shift();this._bufferedBytes-=e[3][dt],Reflect.apply(e[0],this,e.slice(1))}}enqueue(e){this._bufferedBytes+=e[3][dt],this._queue.push(e)}sendFrame(e,t){e.length===2?(this._socket.cork(),this._socket.write(e[0]),this._socket.write(e[1],t),this._socket.uncork()):this._socket.write(e[0],t)}};sh.exports=ml;function gl(n,e,t){typeof t=="function"&&t(e);for(let i=0;i<n._queue.length;i++){let s=n._queue[i],r=s[s.length-1];typeof r=="function"&&r(e)}}function Mg(n,e,t){gl(n,e,t),n.onerror(e)}});var dh=tt((H3,hh)=>{"use strict";var{kForOnEventAttribute:ps,kListener:yl}=Wt(),rh=Symbol("kCode"),oh=Symbol("kData"),ah=Symbol("kError"),lh=Symbol("kMessage"),ch=Symbol("kReason"),_i=Symbol("kTarget"),fh=Symbol("kType"),uh=Symbol("kWasClean"),qt=class{constructor(e){this[_i]=null,this[fh]=e}get target(){return this[_i]}get type(){return this[fh]}};Object.defineProperty(qt.prototype,"target",{enumerable:!0});Object.defineProperty(qt.prototype,"type",{enumerable:!0});var Vn=class extends qt{constructor(e,t={}){super(e),this[rh]=t.code===void 0?0:t.code,this[ch]=t.reason===void 0?"":t.reason,this[uh]=t.wasClean===void 0?!1:t.wasClean}get code(){return this[rh]}get reason(){return this[ch]}get wasClean(){return this[uh]}};Object.defineProperty(Vn.prototype,"code",{enumerable:!0});Object.defineProperty(Vn.prototype,"reason",{enumerable:!0});Object.defineProperty(Vn.prototype,"wasClean",{enumerable:!0});var vi=class extends qt{constructor(e,t={}){super(e),this[ah]=t.error===void 0?null:t.error,this[lh]=t.message===void 0?"":t.message}get error(){return this[ah]}get message(){return this[lh]}};Object.defineProperty(vi.prototype,"error",{enumerable:!0});Object.defineProperty(vi.prototype,"message",{enumerable:!0});var ms=class extends qt{constructor(e,t={}){super(e),this[oh]=t.data===void 0?null:t.data}get data(){return this[oh]}};Object.defineProperty(ms.prototype,"data",{enumerable:!0});var wg={addEventListener(n,e,t={}){for(let s of this.listeners(n))if(!t[ps]&&s[yl]===e&&!s[ps])return;let i;if(n==="message")i=function(r,o){let a=new ms("message",{data:o?r:r.toString()});a[_i]=this,Zr(e,this,a)};else if(n==="close")i=function(r,o){let a=new Vn("close",{code:r,reason:o.toString(),wasClean:this._closeFrameReceived&&this._closeFrameSent});a[_i]=this,Zr(e,this,a)};else if(n==="error")i=function(r){let o=new vi("error",{error:r,message:r.message});o[_i]=this,Zr(e,this,o)};else if(n==="open")i=function(){let r=new qt("open");r[_i]=this,Zr(e,this,r)};else return;i[ps]=!!t[ps],i[yl]=e,t.once?this.once(n,i):this.on(n,i)},removeEventListener(n,e){for(let t of this.listeners(n))if(t[yl]===e&&!t[ps]){this.removeListener(n,t);break}}};hh.exports={CloseEvent:Vn,ErrorEvent:vi,Event:qt,EventTarget:wg,MessageEvent:ms};function Zr(n,e,t){typeof n=="object"&&n.handleEvent?n.handleEvent.call(n,t):n.call(e,t)}});var $r=tt((W3,ph)=>{"use strict";var{tokenChars:gs}=mi();function kt(n,e,t){n[e]===void 0?n[e]=[t]:n[e].push(t)}function Sg(n){let e=Object.create(null),t=Object.create(null),i=!1,s=!1,r=!1,o,a,c=-1,l=-1,f=-1,u=0;for(;u<n.length;u++)if(l=n.charCodeAt(u),o===void 0)if(f===-1&&gs[l]===1)c===-1&&(c=u);else if(u!==0&&(l===32||l===9))f===-1&&c!==-1&&(f=u);else if(l===59||l===44){if(c===-1)throw new SyntaxError(`Unexpected character at index ${u}`);f===-1&&(f=u);let h=n.slice(c,f);l===44?(kt(e,h,t),t=Object.create(null)):o=h,c=f=-1}else throw new SyntaxError(`Unexpected character at index ${u}`);else if(a===void 0)if(f===-1&&gs[l]===1)c===-1&&(c=u);else if(l===32||l===9)f===-1&&c!==-1&&(f=u);else if(l===59||l===44){if(c===-1)throw new SyntaxError(`Unexpected character at index ${u}`);f===-1&&(f=u),kt(t,n.slice(c,f),!0),l===44&&(kt(e,o,t),t=Object.create(null),o=void 0),c=f=-1}else if(l===61&&c!==-1&&f===-1)a=n.slice(c,u),c=f=-1;else throw new SyntaxError(`Unexpected character at index ${u}`);else if(s){if(gs[l]!==1)throw new SyntaxError(`Unexpected character at index ${u}`);c===-1?c=u:i||(i=!0),s=!1}else if(r)if(gs[l]===1)c===-1&&(c=u);else if(l===34&&c!==-1)r=!1,f=u;else if(l===92)s=!0;else throw new SyntaxError(`Unexpected character at index ${u}`);else if(l===34&&n.charCodeAt(u-1)===61)r=!0;else if(f===-1&&gs[l]===1)c===-1&&(c=u);else if(c!==-1&&(l===32||l===9))f===-1&&(f=u);else if(l===59||l===44){if(c===-1)throw new SyntaxError(`Unexpected character at index ${u}`);f===-1&&(f=u);let h=n.slice(c,f);i&&(h=h.replace(/\\/g,""),i=!1),kt(t,a,h),l===44&&(kt(e,o,t),t=Object.create(null),o=void 0),a=void 0,c=f=-1}else throw new SyntaxError(`Unexpected character at index ${u}`);if(c===-1||r||l===32||l===9)throw new SyntaxError("Unexpected end of input");f===-1&&(f=u);let d=n.slice(c,f);return o===void 0?kt(e,d,t):(a===void 0?kt(t,d,!0):i?kt(t,a,d.replace(/\\/g,"")):kt(t,a,d),kt(e,o,t)),e}function Tg(n){return Object.keys(n).map(e=>{let t=n[e];return Array.isArray(t)||(t=[t]),t.map(i=>[e].concat(Object.keys(i).map(s=>{let r=i[s];return Array.isArray(r)||(r=[r]),r.map(o=>o===!0?s:`${s}=${o}`).join("; ")})).join("; ")).join(", ")}).join(", ")}ph.exports={format:Tg,parse:Sg}});var Qr=tt((Y3,Eh)=>{"use strict";var Eg=he("events"),Ag=he("https"),Cg=he("http"),yh=he("net"),mh=he("querystring"),Rg=he("tls"),{randomBytes:Ig,createHash:Pg}=he("crypto"),{Duplex:X3,Readable:q3}=he("stream"),{URL:Jr}=he("url"),dn=pi(),kg=pl(),Lg=xl(),{isBlob:Dg}=mi(),{BINARY_TYPES:gh,CLOSE_TIMEOUT:Ug,EMPTY_BUFFER:xs,GUID:zg,kForOnEventAttribute:_l,kListener:Ng,kStatusCode:Fg,kWebSocket:we,NOOP:Og}=Wt(),{EventTarget:{addEventListener:Bg,removeEventListener:Vg}}=dh(),{format:Gg,parse:Hg}=$r(),{toBuffer:Wg}=us(),_h=Symbol("kAborted"),vl=[8,13],Yt=["CONNECTING","OPEN","CLOSING","CLOSED"],Xg=/^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/,ae=class n extends Eg{constructor(e,t,i){super(),this._binaryType=gh[0],this._closeCode=1006,this._closeFrameReceived=!1,this._closeFrameSent=!1,this._closeMessage=xs,this._closeTimer=null,this._errorEmitted=!1,this._extensions={},this._paused=!1,this._protocol="",this._readyState=n.CONNECTING,this._receiver=null,this._sender=null,this._socket=null,e!==null?(this._bufferedAmount=0,this._isServer=!1,this._redirects=0,t===void 0?!i||i.protocols===void 0?t=[]:Array.isArray(i.protocols)?t=i.protocols:t=[i.protocols]:Array.isArray(t)||(typeof t=="object"&&t!==null?(i=t,i.protocols===void 0?t=[]:Array.isArray(i.protocols)?t=i.protocols:t=[i.protocols]):t=[t]),i=vh(this,e,t,i)):this._isServer=!0,i.autoPong&&(this._autoPong=!0,this._autoPongComplete=()=>Qg(this),this._pendingAutoPongs=0,this._maxPendingAutoPongs=i.maxPendingAutoPongs|0),this._closeTimeout=i.closeTimeout}get binaryType(){return this._binaryType}set binaryType(e){gh.includes(e)&&(this._binaryType=e,this._receiver&&(this._receiver._binaryType=e))}get bufferedAmount(){return this._socket?this._socket._writableState.length+this._sender._bufferedBytes:this._bufferedAmount}get extensions(){return Object.keys(this._extensions).join()}get isPaused(){return this._paused}get onclose(){return null}get onerror(){return null}get onopen(){return null}get onmessage(){return null}get protocol(){return this._protocol}get readyState(){return this._readyState}get url(){return this._url}setSocket(e,t,i){let s=new kg({allowSynchronousEvents:i.allowSynchronousEvents,binaryType:this.binaryType,extensions:this._extensions,isServer:this._isServer,maxBufferedChunks:i.maxBufferedChunks,maxFragments:i.maxFragments,maxPayload:i.maxPayload,skipUTF8Validation:i.skipUTF8Validation}),r=new Lg(e,this._extensions,i.generateMask);this._receiver=s,this._sender=r,this._socket=e,s[we]=this,r[we]=this,e[we]=this,s.on("conclude",jg),s.on("drain",Zg),s.on("error",$g),s.on("message",Jg),s.on("ping",Kg),s.on("pong",ex),r.onerror=tx,e.setTimeout&&e.setTimeout(0),e.setNoDelay&&e.setNoDelay(),t.length>0&&e.unshift(t),e.on("close",wh),e.on("data",Kr),e.on("end",Sh),e.on("error",Th),this._readyState=n.OPEN,this.emit("open")}emitClose(){if(!this._socket){this._readyState=n.CLOSED,this.emit("close",this._closeCode,this._closeMessage);return}this._extensions[dn.extensionName]&&this._extensions[dn.extensionName].cleanup(),this._receiver.removeAllListeners(),this._readyState=n.CLOSED,this.emit("close",this._closeCode,this._closeMessage)}close(e,t){if(this.readyState!==n.CLOSED){if(this.readyState===n.CONNECTING){nt(this,this._req,"WebSocket was closed before the connection was established");return}if(this.readyState===n.CLOSING){this._closeFrameSent&&(this._closeFrameReceived||this._receiver._writableState.errorEmitted)&&this._socket.end();return}this._sender.close(e,t,!this._isServer,i=>{i||(this._closeFrameSent=!0,(this._closeFrameReceived||this._receiver._writableState.errorEmitted)&&this._socket.end())}),this._readyState=n.CLOSING,Mh(this)}}pause(){this.readyState===n.CONNECTING||this.readyState===n.CLOSED||(this._paused=!0,this._socket.pause())}ping(e,t,i){if(this.readyState===n.CONNECTING)throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");if(typeof e=="function"?(i=e,e=t=void 0):typeof t=="function"&&(i=t,t=void 0),typeof e=="number"&&(e=e.toString()),this.readyState!==n.OPEN){bl(this,e,i);return}t===void 0&&(t=!this._isServer),this._sender.ping(e||xs,t,i)}pong(e,t,i){if(this.readyState===n.CONNECTING)throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");if(typeof e=="function"?(i=e,e=t=void 0):typeof t=="function"&&(i=t,t=void 0),typeof e=="number"&&(e=e.toString()),this.readyState!==n.OPEN){bl(this,e,i);return}t===void 0&&(t=!this._isServer),this._sender.pong(e||xs,t,i)}resume(){this.readyState===n.CONNECTING||this.readyState===n.CLOSED||(this._paused=!1,this._receiver._writableState.needDrain||this._socket.resume())}send(e,t,i){if(this.readyState===n.CONNECTING)throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");if(typeof t=="function"&&(i=t,t={}),typeof e=="number"&&(e=e.toString()),this.readyState!==n.OPEN){bl(this,e,i);return}let s={binary:typeof e!="string",mask:!this._isServer,compress:!0,fin:!0,...t};this._extensions[dn.extensionName]||(s.compress=!1),this._sender.send(e||xs,s,i)}terminate(){if(this.readyState!==n.CLOSED){if(this.readyState===n.CONNECTING){nt(this,this._req,"WebSocket was closed before the connection was established");return}this._socket&&(this._readyState=n.CLOSING,this._socket.destroy())}}};Object.defineProperty(ae,"CONNECTING",{enumerable:!0,value:Yt.indexOf("CONNECTING")});Object.defineProperty(ae.prototype,"CONNECTING",{enumerable:!0,value:Yt.indexOf("CONNECTING")});Object.defineProperty(ae,"OPEN",{enumerable:!0,value:Yt.indexOf("OPEN")});Object.defineProperty(ae.prototype,"OPEN",{enumerable:!0,value:Yt.indexOf("OPEN")});Object.defineProperty(ae,"CLOSING",{enumerable:!0,value:Yt.indexOf("CLOSING")});Object.defineProperty(ae.prototype,"CLOSING",{enumerable:!0,value:Yt.indexOf("CLOSING")});Object.defineProperty(ae,"CLOSED",{enumerable:!0,value:Yt.indexOf("CLOSED")});Object.defineProperty(ae.prototype,"CLOSED",{enumerable:!0,value:Yt.indexOf("CLOSED")});["binaryType","bufferedAmount","extensions","isPaused","protocol","readyState","url"].forEach(n=>{Object.defineProperty(ae.prototype,n,{enumerable:!0})});["open","error","close","message"].forEach(n=>{Object.defineProperty(ae.prototype,`on${n}`,{enumerable:!0,get(){for(let e of this.listeners(n))if(e[_l])return e[Ng];return null},set(e){for(let t of this.listeners(n))if(t[_l]){this.removeListener(n,t);break}typeof e=="function"&&this.addEventListener(n,e,{[_l]:!0})}})});ae.prototype.addEventListener=Bg;ae.prototype.removeEventListener=Vg;Eh.exports=ae;function vh(n,e,t,i){let s={allowSynchronousEvents:!0,autoPong:!0,closeTimeout:Ug,protocolVersion:vl[1],maxBufferedChunks:262144,maxFragments:16384,maxPayload:104857600,maxPendingAutoPongs:60,skipUTF8Validation:!1,perMessageDeflate:!0,followRedirects:!1,maxRedirects:10,...i,socketPath:void 0,hostname:void 0,protocol:void 0,protocols:void 0,timeout:void 0,method:"GET",host:void 0,path:void 0,port:void 0};if(!vl.includes(s.protocolVersion))throw new RangeError(`Unsupported protocol version: ${s.protocolVersion} (supported versions: ${vl.join(", ")})`);let r;if(e instanceof Jr)r=e;else try{r=new Jr(e)}catch{throw new SyntaxError(`Invalid URL: ${e}`)}(r.protocol==="http:"||r.protocol==="https:")&&(r=new Jr(r),r.protocol=r.protocol==="http:"?"ws:":"wss:"),n._url=r.href;let o=r.protocol==="wss:",a=r.protocol==="ws+unix:",c;if(r.protocol!=="ws:"&&!o&&!a?c=`The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`:a&&!r.pathname?c="The URL's pathname is empty":r.hash&&(c="The URL contains a fragment identifier"),c){let m=new SyntaxError(c);if(n._redirects===0)throw m;ys(n,m);return}let l=o?443:80,f=Ig(16).toString("base64"),u=o?Ag.request:Cg.request,d=new Set,h;if(s.createConnection=s.createConnection||(o?Yg:qg),s.defaultPort=s.defaultPort||l,s.port=r.port||l,s.host=r.hostname.startsWith("[")?r.hostname.slice(1,-1):r.hostname,s.headers={...s.headers,"Sec-WebSocket-Version":s.protocolVersion,"Sec-WebSocket-Key":f,Connection:"Upgrade",Upgrade:"websocket"},s.path=r.pathname+r.search,s.timeout=s.handshakeTimeout,s.perMessageDeflate&&(h=new dn({...s.perMessageDeflate,isServer:!1,maxPayload:s.maxPayload}),s.headers["Sec-WebSocket-Extensions"]=Gg({[dn.extensionName]:h.offer()})),t.length){for(let m of t){if(typeof m!="string"||!Xg.test(m)||d.has(m))throw new SyntaxError("An invalid or duplicated subprotocol was specified");d.add(m)}s.headers["Sec-WebSocket-Protocol"]=t.join(",")}if(s.origin&&(s.protocolVersion<13?s.headers["Sec-WebSocket-Origin"]=s.origin:s.headers.Origin=s.origin),r.username||r.password){let m=mh.unescape(r.username),g=mh.unescape(r.password);s.auth=`${m}:${g}`}if(a){let m=s.path.indexOf(":");m===-1?(s.socketPath=s.path,s.path=""):(s.socketPath=s.path.slice(0,m),s.path=s.path.slice(m+1))}let p;if(s.followRedirects){if(n._redirects===0){n._originalIpc=a,n._originalSecure=o,n._originalHostOrSocketPath=a?s.socketPath:r.host;let m=i&&i.headers;if(i={...i,headers:{}},m)for(let[g,_]of Object.entries(m))i.headers[g.toLowerCase()]=_}else if(n.listenerCount("redirect")===0){let m=a?n._originalIpc?s.socketPath===n._originalHostOrSocketPath:!1:n._originalIpc?!1:r.host===n._originalHostOrSocketPath;(!m||n._originalSecure&&!o)&&(delete s.headers.authorization,delete s.headers.cookie,m||delete s.headers.host,s.auth=void 0)}s.auth&&!i.headers.authorization&&(i.headers.authorization="Basic "+Buffer.from(s.auth).toString("base64"));try{p=n._req=u(s)}catch(m){if(n._redirects===0)throw m;ys(n,m);return}n._redirects&&n.emit("redirect",n.url,p)}else p=n._req=u(s);return s.timeout&&p.on("timeout",()=>{nt(n,p,"Opening handshake has timed out")}),p.on("error",m=>{p===null||p[_h]||(p=n._req=null,ys(n,m))}),p.on("response",m=>{let g=m.headers.location,_=m.statusCode;if(g&&s.followRedirects&&_>=300&&_<400){if(++n._redirects>s.maxRedirects){nt(n,p,"Maximum redirects exceeded");return}p.abort();let y;try{y=new Jr(g,e)}catch{let w=new SyntaxError(`Invalid URL: ${g}`);ys(n,w);return}vh(n,y,t,i)}else n.emit("unexpected-response",p,m)||nt(n,p,`Unexpected server response: ${m.statusCode}`)}),p.on("upgrade",(m,g,_)=>{if(n.emit("upgrade",m),n.readyState!==ae.CONNECTING)return;p=n._req=null;let y=m.headers.upgrade;if(y===void 0||y.toLowerCase()!=="websocket"){nt(n,g,"Invalid Upgrade header");return}let x=Pg("sha1").update(f+zg).digest("base64");if(m.headers["sec-websocket-accept"]!==x){nt(n,g,"Invalid Sec-WebSocket-Accept header");return}let w=m.headers["sec-websocket-protocol"],T;if(w!==void 0?d.size?d.has(w)||(T="Server sent an invalid subprotocol"):T="Server sent a subprotocol but none was requested":d.size&&(T="Server sent no subprotocol"),T){nt(n,g,T);return}w&&(n._protocol=w);let b=m.headers["sec-websocket-extensions"];if(b!==void 0){if(!h){nt(n,g,"Server sent a Sec-WebSocket-Extensions header but no extension was requested");return}let M;try{M=Hg(b)}catch{nt(n,g,"Invalid Sec-WebSocket-Extensions header");return}let E=Object.keys(M);if(E.length!==1||E[0]!==dn.extensionName){nt(n,g,"Server indicated an extension that was not requested");return}try{h.accept(M[dn.extensionName])}catch{nt(n,g,"Invalid Sec-WebSocket-Extensions header");return}n._extensions[dn.extensionName]=h}n.setSocket(g,_,{allowSynchronousEvents:s.allowSynchronousEvents,generateMask:s.generateMask,maxBufferedChunks:s.maxBufferedChunks,maxFragments:s.maxFragments,maxPayload:s.maxPayload,skipUTF8Validation:s.skipUTF8Validation})}),s.finishRequest?s.finishRequest(p,n):p.end(),s}function ys(n,e){n._readyState=ae.CLOSING,n._errorEmitted=!0,n.emit("error",e),n.emitClose()}function qg(n){return n.path=n.socketPath,yh.connect(n)}function Yg(n){return n.path=void 0,!n.servername&&n.servername!==""&&(n.servername=yh.isIP(n.host)?"":n.host),Rg.connect(n)}function nt(n,e,t){n._readyState=ae.CLOSING;let i=new Error(t);Error.captureStackTrace(i,nt),e.setHeader?(e[_h]=!0,e.abort(),e.socket&&!e.socket.destroyed&&e.socket.destroy(),process.nextTick(ys,n,i)):(e.destroy(i),e.once("error",n.emit.bind(n,"error")),e.once("close",n.emitClose.bind(n)))}function bl(n,e,t){if(e){let i=Dg(e)?e.size:Wg(e).length;n._socket?n._sender._bufferedBytes+=i:n._bufferedAmount+=i}if(t){let i=new Error(`WebSocket is not open: readyState ${n.readyState} (${Yt[n.readyState]})`);process.nextTick(t,i)}}function jg(n,e){let t=this[we];t._closeFrameReceived=!0,t._closeCode=n,e.length===0?t._closeMessage=xs:(t._closeMessage=Buffer.allocUnsafeSlow(e.length),t._closeMessage.set(e)),t._socket[we]!==void 0&&(t._socket.removeListener("data",Kr),process.nextTick(bh,t._socket),n===1005?t.close():t.close(n,e))}function Zg(){let n=this[we];n.isPaused||n._socket.resume()}function $g(n){let e=this[we];e._socket[we]!==void 0&&(e._socket.removeListener("data",Kr),process.nextTick(bh,e._socket),e.close(n[Fg])),e._errorEmitted||(e._errorEmitted=!0,e.emit("error",n))}function xh(){this[we].emitClose()}function Jg(n,e){this[we].emit("message",n,e)}function Kg(n){let e=this[we];e._autoPong&&e.readyState===ae.OPEN&&(e._maxPendingAutoPongs>0&&e._pendingAutoPongs>=e._maxPendingAutoPongs?e.terminate():(e._pendingAutoPongs++,e.pong(n,!this._isServer,e._autoPongComplete))),e.emit("ping",n)}function Qg(n){n._pendingAutoPongs--}function ex(n){this[we].emit("pong",n)}function bh(n){n.resume()}function tx(n){let e=this[we];e.readyState!==ae.CLOSED&&(e.readyState===ae.OPEN&&(e._readyState=ae.CLOSING,Mh(e)),this._socket.end(),e._errorEmitted||(e._errorEmitted=!0,e.emit("error",n)))}function Mh(n){n._closeTimer=setTimeout(n._socket.destroy.bind(n._socket),n._closeTimeout)}function wh(){let n=this[we];if(this.removeListener("close",wh),this.removeListener("data",Kr),this.removeListener("end",Sh),n._readyState=ae.CLOSING,!this._readableState.endEmitted&&!n._closeFrameReceived&&!n._receiver._writableState.errorEmitted&&this._readableState.length!==0){let e=this.read(this._readableState.length);n._receiver.write(e)}n._receiver.end(),this[we]=void 0,clearTimeout(n._closeTimer),n._receiver._writableState.finished||n._receiver._writableState.errorEmitted?n.emitClose():(n._receiver.on("error",xh),n._receiver.on("finish",xh))}function Kr(n){this[we]._receiver.write(n)||this.pause()}function Sh(){let n=this[we];n._readyState=ae.CLOSING,n._receiver.end(),this.end()}function Th(){let n=this[we];this.removeListener("error",Th),this.on("error",Og),n&&(n._readyState=ae.CLOSING,this.destroy())}});var Ih=tt((Z3,Rh)=>{"use strict";var j3=Qr(),{Duplex:nx}=he("stream");function Ah(n){n.emit("close")}function ix(){!this.destroyed&&this._writableState.finished&&this.destroy()}function Ch(n){this.removeListener("error",Ch),this.destroy(),this.listenerCount("error")===0&&this.emit("error",n)}function sx(n,e){let t=!0,i=new nx({...e,autoDestroy:!1,emitClose:!1,objectMode:!1,writableObjectMode:!1});return n.on("message",function(r,o){let a=!o&&i._readableState.objectMode?r.toString():r;i.push(a)||n.pause()}),n.once("error",function(r){i.destroyed||(t=!1,i.destroy(r))}),n.once("close",function(){i.destroyed||i.push(null)}),i._destroy=function(s,r){if(n.readyState===n.CLOSED){r(s),process.nextTick(Ah,i);return}let o=!1;n.once("error",function(c){o=!0,r(c)}),n.once("close",function(){o||r(s),process.nextTick(Ah,i)}),t&&n.terminate()},i._final=function(s){if(n.readyState===n.CONNECTING){n.once("open",function(){i._final(s)});return}n._socket!==null&&(n._socket._writableState.finished?(s(),i._readableState.endEmitted&&i.destroy()):(n._socket.once("finish",function(){s()}),n.close()))},i._read=function(){n.isPaused&&n.resume()},i._write=function(s,r,o){if(n.readyState===n.CONNECTING){n.once("open",function(){i._write(s,r,o)});return}n.send(s,o)},i.on("end",ix),i.on("error",Ch),i}Rh.exports=sx});var Ml=tt(($3,Ph)=>{"use strict";var{tokenChars:rx}=mi();function ox(n){let e=new Set,t=-1,i=-1,s=0;for(s;s<n.length;s++){let o=n.charCodeAt(s);if(i===-1&&rx[o]===1)t===-1&&(t=s);else if(s!==0&&(o===32||o===9))i===-1&&t!==-1&&(i=s);else if(o===44){if(t===-1)throw new SyntaxError(`Unexpected character at index ${s}`);i===-1&&(i=s);let a=n.slice(t,i);if(e.has(a))throw new SyntaxError(`The "${a}" subprotocol is duplicated`);e.add(a),t=i=-1}else throw new SyntaxError(`Unexpected character at index ${s}`)}if(t===-1||i!==-1)throw new SyntaxError("Unexpected end of input");let r=n.slice(t,s);if(e.has(r))throw new SyntaxError(`The "${r}" subprotocol is duplicated`);return e.add(r),e}Ph.exports={parse:ox}});var Fh=tt((K3,Nh)=>{"use strict";var ax=he("events"),eo=he("http"),{Duplex:J3}=he("stream"),{createHash:lx}=he("crypto"),kh=$r(),Gn=pi(),cx=Ml(),fx=Qr(),{CLOSE_TIMEOUT:ux,GUID:hx,kWebSocket:dx}=Wt(),px=/^[+/0-9A-Za-z]{22}==$/,Lh=0,Dh=1,zh=2,wl=class extends ax{constructor(e,t){if(super(),e={allowSynchronousEvents:!0,autoPong:!0,maxBufferedChunks:256*1024,maxFragments:16*1024,maxPayload:100*1024*1024,maxPendingAutoPongs:60,skipUTF8Validation:!1,perMessageDeflate:!1,handleProtocols:null,clientTracking:!0,closeTimeout:ux,verifyClient:null,noServer:!1,backlog:null,server:null,host:null,path:null,port:null,WebSocket:fx,...e},e.port==null&&!e.server&&!e.noServer||e.port!=null&&(e.server||e.noServer)||e.server&&e.noServer)throw new TypeError('One and only one of the "port", "server", or "noServer" options must be specified');if(e.port!=null?(this._server=eo.createServer((i,s)=>{let r=eo.STATUS_CODES[426];s.writeHead(426,{"Content-Length":r.length,"Content-Type":"text/plain"}),s.end(r)}),this._server.listen(e.port,e.host,e.backlog,t)):e.server&&(this._server=e.server),this._server){let i=this.emit.bind(this,"connection");this._removeListeners=mx(this._server,{listening:this.emit.bind(this,"listening"),error:this.emit.bind(this,"error"),upgrade:(s,r,o)=>{this.handleUpgrade(s,r,o,i)}})}e.perMessageDeflate===!0&&(e.perMessageDeflate={}),e.clientTracking&&(this.clients=new Set,this._shouldEmitClose=!1),this.options=e,this._state=Lh}address(){if(this.options.noServer)throw new Error('The server is operating in "noServer" mode');return this._server?this._server.address():null}close(e){if(this._state===zh){e&&this.once("close",()=>{e(new Error("The server is not running"))}),process.nextTick(_s,this);return}if(e&&this.once("close",e),this._state!==Dh)if(this._state=Dh,this.options.noServer||this.options.server)this._server&&(this._removeListeners(),this._removeListeners=this._server=null),this.clients?this.clients.size?this._shouldEmitClose=!0:process.nextTick(_s,this):process.nextTick(_s,this);else{let t=this._server;this._removeListeners(),this._removeListeners=this._server=null,t.close(()=>{_s(this)})}}shouldHandle(e){if(this.options.path){let t=e.url.indexOf("?");if((t!==-1?e.url.slice(0,t):e.url)!==this.options.path)return!1}return!0}handleUpgrade(e,t,i,s){t.on("error",Uh);let r=e.headers["sec-websocket-key"],o=e.headers.upgrade,a=e.headers["sec-websocket-version"];if(e.method!=="GET"){Hn(this,e,t,405,"Invalid HTTP method");return}if(o===void 0||o.toLowerCase()!=="websocket"){Hn(this,e,t,400,"Invalid Upgrade header");return}if(r===void 0||!px.test(r)){Hn(this,e,t,400,"Missing or invalid Sec-WebSocket-Key header");return}if(a!=="13"&&a!=="8"){Hn(this,e,t,400,"Missing or invalid Sec-WebSocket-Version header",{"Sec-WebSocket-Version":"13, 8"});return}if(!this.shouldHandle(e)){vs(t,400);return}let c=e.headers["sec-websocket-protocol"],l=new Set;if(c!==void 0)try{l=cx.parse(c)}catch{Hn(this,e,t,400,"Invalid Sec-WebSocket-Protocol header");return}let f=e.headers["sec-websocket-extensions"],u={};if(this.options.perMessageDeflate&&f!==void 0){let d=new Gn({...this.options.perMessageDeflate,isServer:!0,maxPayload:this.options.maxPayload});try{let h=kh.parse(f);h[Gn.extensionName]&&(d.accept(h[Gn.extensionName]),u[Gn.extensionName]=d)}catch{Hn(this,e,t,400,"Invalid or unacceptable Sec-WebSocket-Extensions header");return}}if(this.options.verifyClient){let d={origin:e.headers[`${a==="8"?"sec-websocket-origin":"origin"}`],secure:!!(e.socket.authorized||e.socket.encrypted),req:e};if(this.options.verifyClient.length===2){this.options.verifyClient(d,(h,p,m,g)=>{if(!h)return vs(t,p||401,m,g);this.completeUpgrade(u,r,l,e,t,i,s)});return}if(!this.options.verifyClient(d))return vs(t,401)}this.completeUpgrade(u,r,l,e,t,i,s)}completeUpgrade(e,t,i,s,r,o,a){if(!r.readable||!r.writable)return r.destroy();if(r[dx])throw new Error("server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration");if(this._state>Lh)return vs(r,503);let l=["HTTP/1.1 101 Switching Protocols","Upgrade: websocket","Connection: Upgrade",`Sec-WebSocket-Accept: ${lx("sha1").update(t+hx).digest("base64")}`],f=new this.options.WebSocket(null,void 0,this.options);if(i.size){let u=this.options.handleProtocols?this.options.handleProtocols(i,s):i.values().next().value;u&&(l.push(`Sec-WebSocket-Protocol: ${u}`),f._protocol=u)}if(e[Gn.extensionName]){let u=e[Gn.extensionName].params,d=kh.format({[Gn.extensionName]:[u]});l.push(`Sec-WebSocket-Extensions: ${d}`),f._extensions=e}this.emit("headers",l,s),r.write(l.concat(`\r
`).join(`\r
`)),r.removeListener("error",Uh),f.setSocket(r,o,{allowSynchronousEvents:this.options.allowSynchronousEvents,maxBufferedChunks:this.options.maxBufferedChunks,maxFragments:this.options.maxFragments,maxPayload:this.options.maxPayload,skipUTF8Validation:this.options.skipUTF8Validation}),this.clients&&(this.clients.add(f),f.on("close",()=>{this.clients.delete(f),this._shouldEmitClose&&!this.clients.size&&process.nextTick(_s,this)})),a(f,s)}};Nh.exports=wl;function mx(n,e){for(let t of Object.keys(e))n.on(t,e[t]);return function(){for(let i of Object.keys(e))n.removeListener(i,e[i])}}function _s(n){n._state=zh,n.emit("close")}function Uh(){this.destroy()}function vs(n,e,t,i){t=t||eo.STATUS_CODES[e],i={Connection:"close","Content-Type":"text/html","Content-Length":Buffer.byteLength(t),...i},n.once("finish",n.destroy),n.end(`HTTP/1.1 ${e} ${eo.STATUS_CODES[e]}\r
`+Object.keys(i).map(s=>`${s}: ${i[s]}`).join(`\r
`)+`\r
\r
`+t)}function Hn(n,e,t,i,s,r){if(n.listenerCount("wsClientError")){let o=new Error(s);Error.captureStackTrace(o,Hn),n.emit("wsClientError",o,t,e)}else vs(t,i,s,r)}});function Tx([n,e],[t,i],[s,r]){let o=s-t,a=r-i,c=je(((n-t)*o+(e-i)*a)/(o*o+a*a||1),0,1);return Math.hypot(n-t-c*o,e-i-c*a)}function kl(n,e,t,i,s){Mi.push({x:n,z:e,w:t,d:i,kind:s})}function it(n,e,t,i,s){Pl.push({kind:n,x:e,z:t,w:i,d:s}),i&&kl(e,t,i,s,n)}function Xh(n,e,t){Ms.push([n,e,t]),pn.push({x:n,z:e,r:.13+t*.031,kind:"pine"})}function no(){return Tl=Math.imul(Tl,1664525)+1013904223>>>0,Tl/4294967296}function Ce(n,e,t){return Math.hypot(Math.max(0,Math.abs(n-t.x)-t.w/2),Math.max(0,Math.abs(e-t.z)-t.d/2))}function Pe(n,e,t=Oe.radius,i=Mi){if(Math.max(Math.abs(n),Math.abs(e))>Oe.world/2-t)return"boundary";let s=e<=-108&&Math.abs(n-io(e))<=2-t&&e>=-146+t;if(Math.hypot(n,e)>129.25-t&&!s)return"rail";if(s)return null;if(e<-108.6&&Math.abs(n-io(e))<2+t)return"bridge";for(let r of i)if(Ce(n,e,r)<t)return r.kind;for(let r of pn)if(Math.abs(n-r.x)<r.r+t&&Math.hypot(n-r.x,e-r.z)<r.r+t)return r.kind;return null}function Wn(n,e,t,i=!1,s=Mi){let r=Math.max(1,Math.ceil(Math.hypot(e,t)/.09)),o=null;for(let a=0;a<r;a++){let c=n.x+e/r,l=n.z+t/r,f=Pe(c,l,Oe.radius,s);if(!f){n.x=c,n.z=l;continue}if(o=f,!i)break;Pe(c,n.z,Oe.radius,s)||(n.x=c),Pe(n.x,l,Oe.radius,s)||(n.z=l)}return o}var Oe,Sx,je,Bh,Vh,io,Ex,bs,Gh,Ax,El,Hh,Cx,Al,Cl,Rl,Rx,bi,Il,Wh,Pl,Mi,pn,Ms,Tl,Se=Z(()=>{Oe=Object.freeze({world:300,core:180,plaza:46,crown:12,tree:18,lake:[60,-48,50,35],rail:132,street:10,lane:4,door:2.25,height:1.55,eye:1.32,radius:.32,speed:2.5}),Sx=(n,e)=>Math.hypot(e[0]-n[0],e[1]-n[1]),je=(n,e,t)=>Math.max(e,Math.min(t,n));Bh=(n,e)=>Math.min(...e.slice(1).map((t,i)=>Tx(n,e[i],t))),Vh=(n,e=Oe.rail)=>[Math.sin(n)*e,Math.cos(n)*e],io=n=>je((-n-134)*8/26,-8,0),Ex=n=>je((-n-108)/22,0,1)*5.6,bs=(n,e)=>e<-108&&Math.abs(n-io(e))<=2.08?Ex(e):0,Gh=[[0,116],[0,86],[-9,65],[0,43],[0,23]],Ax=[[0,116],[-75,88],[-108,18],[-80,-80],[0,-80],[92,-80],[100,-12],[85,67],[0,116]],El=[[0,-23],[0,-25],[21,-18],[57,-21],[60,-30.5]],Hh=[[0,-23],[0,-79],[-8,-108],[io(-130),-130],[0,-134],[0,-144]],Cx=Array.from({length:513},(n,e)=>Vh(Math.PI*2*e/512)),Al=[[10,[...Gh.slice(0,-1),[0,-79]]],[10,[[-66,73],[-6,73],[36,73],[68,51],[68,0],[0,0],[-73,0],[-94,0]]],[10,[[-73,73],[-73,-62],[-33,-62],[0,-79],[51,-78],[83,-78]]],[10,El.slice(1,-1).concat([[68,0]])],[4,El.slice(-2)],[4,Hh.slice(1,3)],[4,[[-50,73],[-50,88],[-65,88]]],[4,[[-22,0],[-22,-31],[-14,-36],[0,-36]]],[4,[[68,51],[77,57],[77,79],[86,93]]]],Cl=[{id:"entry",name:"\u8F66\u7AD9\u5230\u5E7F\u573A",short:"\u5165\u53E3\u8857",points:Gh,from:"\u8F66\u7AD9",to:"\u4E2D\u592E\u5E7F\u573A"},{id:"loop",name:"\u73AF\u9547\u6B65\u9053",short:"\u73AF\u9547",points:Ax,from:"\u8F66\u7AD9",to:"\u8F66\u7AD9"},{id:"lake",name:"\u5E7F\u573A\u5230\u51B0\u6E56",short:"\u6E56\u5CB8",points:El,from:"\u5E7F\u573A\u5317\u7F18",to:"\u51B0\u6E56"},{id:"forest",name:"\u5317\u5761\u6797\u95F4\u5C0F\u5F84",short:"\u6797\u9053",points:Hh,from:"\u5E7F\u573A\u5317\u7F18",to:"\u89C2\u666F\u53F0"},{id:"rail",name:"\u73AF\u9547\u94C1\u8DEF\u7EBF",short:"\u94C1\u8DEF",points:Cx,from:"\u5357\u7AD9\u53F0",to:"\u5357\u7AD9\u53F0",rail:!0}].map(n=>{let e=i=>n.rail?0:bs(...i),t=n.points.slice(1).map((i,s)=>Math.hypot(Sx(i,n.points[s]),e(i)-e(n.points[s])));return{...n,lengths:t,length:t.reduce((i,s)=>i+s),speed:n.rail?10.37:Oe.speed}}),Rl=[[-39.5,34,47,48],[-42,-33,40,38],[31.5,39+1/3,39,34]],Rx=[[276,435],[276,474],[360,309],[414,309],[579,336],[611,354],[484,378,30,33],[741,459],[696,570],[763,573],[697,648],[763,648],[414,778],[453,778],[330,778],[607,778],[650,778],[725,729],[408,720],[544,705],[459,720]],bi=Rx.map(([n,e,t=27,i=21],s)=>({x:(n+t/2-540)/3,z:(e+i/2-540)/3,w:t/3,d:i/3,kind:s===6?"tower":"house"}));for(let[n,e,t=8,i=7,s="house"]of[[-11.5,98],[12.5,98],[-14,84],[15,83],[-13,35],[14,32],[53,-69,8,7,"boathouse"],[1,66,5,3.5,"kiosk"]])bi.push({x:n,z:e,w:t,d:i,kind:s});Il=[[-10,122+5/6,12,9],[10,122+5/6,12,9]],Wh=[["\u8F66\u7AD9",0,116,0],["\u5E7F\u573A",0,23,0],["\u6E56\u7554\u957F\u6905",60,-29,0],["\u677E\u6797",-8,-108,Math.PI],["\u949F\u697C",-13.67,-36,0],["\u5317\u5761",0,-144,Math.PI],["\u5357\u7AD9\u53F0",0,128.3,Math.PI],["\u5C3A\u5EA6\u6837\u677F",-3,108.7,-Math.PI/2],["\u82B1\u56ED\u5C0F\u5DF7",-50,76,Math.PI],["\u8857\u53E3",-9,65,.135]],Pl=[],Mi=[],pn=[];for(let n of bi)kl(n.x,n.z,n.w,n.d,n.kind);for(let n of Il)kl(...n,"station");it("unit",-7,110.8,1,1);it("door",-7,108.7,.25,1.6);it("model",-6.7,106.9,.6,.6);it("bells",6.85,108,3.6,.6);it("bench",-5.7,105,2.5,.85);it("bench",55.6,-28.5,2.5,.85);it("bench",9,16,2.5,.85);it("clock",-5.3,112.4,.45,.45);it("figure",0,8,.55,.55);for(let n of[-1,1]){it("gate",n*5.5,85,.62,.62);for(let e of[106,95,80,44,30,18,-17,-34,-57,-70]){let t=(e===80?-2.4:0)+n*6.15;it("lamp",t,e,.35,.35)}for(let e of[33,64,83])it("lamp",e,-48+n*20.4,.35,.35);for(let e of[27,47,-35,-61])it("lamp",e,n*6.4,.35,.35)}pn.push({x:0,z:0,r:1.1,kind:"spruce"});Ms=[];for(let n of[[-10,106,8],[11,105,10],[7.5,102,5.4],[-16,104,6],[-7.4,88,7.8],[9,87,8.6],[-17,91,10],[-18,78,7],[12,70,7.5],[-7,46,9],[8.5,40,8],[-17,27,10],[20,23,6],[29,-16,6],[-5.2,-86,11],[-.9,-90,9],[-8.2,-95,12],[-2,-98,11],[-10.8,-102,11],[-3,-105,12],[0,-93,12],[-6.65,-92,10],[-11,-110,11],[-9,-116,10]])Xh(...n);Tl=742971;for(let n=0;n<1800;n++){let e=no()*294-147,t=no()*294-147,i=3.4+no()*8,s=Math.hypot(e,t),r=[e,t];s<27||Math.abs(s-132)<4||Math.abs(e)<6&&t<-80||s<82&&no()<.87||Math.hypot((e-60)/28,(t+48)/21)<1||e>72&&t>53||Al.some(([o,a])=>Bh(r,a)<o/2+1.9)||Cl.slice(0,4).some(o=>Bh(r,o.points)<2.75)||Rl.some(([o,a,c,l])=>Math.abs(e-o)<c/2&&Math.abs(t-a)<l/2)||Mi.some(o=>Ce(e,t,o)<2)||Ms.some(([o,a])=>Math.hypot(e-o,t-a)<4.1)||Xh(e,t,i)}});var Ll,pt=Z(()=>{Ll=typeof __ADVENT__<"u"&&__ADVENT__});function ro(n,e){let t=n?1.165:.572,i=e?6.21:2.89;return{place:Ss,x:(e?-14.607:-14.514)+i*Math.sin(t),z:(e?61.016:60.923)+i*Math.cos(t),face:-t}}var ws,so,Ss,Dl,qh,Yh,oo,Ts=Z(()=>{ws={role:"deer",name:"\u9A6F\u9E7F\u677E\u679C",start:[-13.82,60.27],yaw:.492,size:1,height:1.12,radius:.463,line:"\u5B83\u5411\u4F60\u70B9\u70B9\u5934\uFF0C\u9888\u94C3\u53EE\u5F53\u54CD\u3002"},so={x:-15.34,z:61.41,yaw:.788},Ss=20;Dl=ro(0,!1),qh=ro(1,!1),Yh={name:"\u9A6F\u9E7F\u4E0E\u96EA\u6A47",x:Dl.x,z:Dl.z,yaw:Dl.face,tilt:.148,friend:[qh.x,qh.z]},oo=[{kind:"antlers",x:ws.start[0],z:ws.start[1],w:.73,d:1.063},{kind:"sleigh",x:so.x,z:so.z,w:1.19,d:1.18},...[-1,1].map(n=>({kind:"runner",x:so.x+.515*n,z:so.z-.515*n,w:.641,d:.662}))]});function Gi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]+"-"+ke[e&255]+ke[e>>8&255]+"-"+ke[e>>16&15|64]+ke[e>>24&255]+"-"+ke[t&63|128]+ke[t>>8&255]+"-"+ke[t>>16&255]+ke[t>>24&255]+ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]).toLowerCase()}function oe(n,e,t){return Math.max(e,Math.min(t,n))}function _c(n,e){return(n%e+e)%e}function Ix(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Px(n,e,t){return n!==e?(t-n)/(e-n):0}function ks(n,e,t){return(1-t)*n+t*e}function kx(n,e,t,i){return ks(n,e,1-Math.exp(-t*i))}function Lx(n,e=1){return e-Math.abs(_c(n,e*2)-e)}function Dx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Ux(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function zx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Nx(n,e){return n+Math.random()*(e-n)}function Fx(n){return n*(.5-Math.random())}function Ox(n){n!==void 0&&(jh=n);let e=jh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Bx(n){return n*md}function Vx(n){return n*yc}function Gx(n){return(n&n-1)===0&&n!==0}function Hx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Wx(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Xx(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+i)/2),f=o((e+i)/2),u=r((e-i)/2),d=o((e-i)/2),h=r((i-e)/2),p=o((i-e)/2);switch(s){case"XYX":n.set(a*f,c*u,c*d,a*l);break;case"YZY":n.set(c*d,a*f,c*u,a*l);break;case"ZXZ":n.set(c*u,c*d,a*f,a*l);break;case"XZX":n.set(a*f,c*p,c*h,a*l);break;case"YXY":n.set(c*h,a*f,c*p,a*l);break;case"ZYZ":n.set(c*p,c*h,a*f,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Pi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Be(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}function gd(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function tc(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function nc(n){n in $h||($h[n]=!0,console.warn(n))}function qx(){let n={enabled:!0,workingColorSpace:Jl,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===vo&&(s.r=$t(s.r),s.g=$t(s.g),s.b=$t(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===vo&&(s.r=Li(s.r),s.g=Li(s.g),s.b=Li(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===xc?Kl:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return nc("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return nc("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Jl]:{primaries:e,whitePoint:i,transfer:Kl,toXYZ:Jh,fromXYZ:Kh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ot},outputColorSpaceConfig:{drawingBufferColorSpace:ot}},[ot]:{primaries:e,whitePoint:i,transfer:vo,toXYZ:Jh,fromXYZ:Kh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ot}}}),n}function $t(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Li(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}function Nl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?wo.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}function Ol(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){qn.fromArray(n,r);let a=s.x*Math.abs(qn.x)+s.y*Math.abs(qn.y)+s.z*Math.abs(qn.z),c=e.dot(qn),l=t.dot(qn),f=i.dot(qn);if(Math.max(-Math.max(c,l,f),Math.min(c,l,f))>a)return!1}return!0}function Gl(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}function yd(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Ve(n){let e={};for(let t=0;t<n.length;t++){let i=yd(n[t]);for(let s in i)e[s]=i[s]}return e}function vc(){let n=0,e=0,t=0,i=0;function s(r,o,a,c){n=r,e=a,t=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,f,u){let d=(o-r)/l-(a-r)/(l+f)+(a-o)/f,h=(a-o)/f-(c-o)/(f+u)+(c-a)/u;d*=f,h*=f,s(o,a,d,h)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}function od(n,e,t,i,s){let r=(i-e)*.5,o=(s-t)*.5,a=n*n,c=n*a;return(2*t-2*i+r+o)*c+(-3*t+3*i-2*r-o)*a+r*n+t}function sy(n,e){let t=1-n;return t*t*e}function ry(n,e){return 2*(1-n)*n*e}function oy(n,e){return n*n*e}function Ls(n,e,t,i){return sy(n,e)+ry(n,t)+oy(n,i)}function ay(n,e){let t=1-n;return t*t*t*e}function ly(n,e){let t=1-n;return 3*t*t*n*e}function cy(n,e){return 3*(1-n)*n*n*e}function fy(n,e){return n*n*n*e}function Ds(n,e,t,i,s){return ay(n,e)+ly(n,t)+cy(n,i)+fy(n,s)}function uy(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=_d(n,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(i&&(r=gy(n,e,r,t)),n.length>80*t){a=1/0,c=1/0;let f=-1/0,u=-1/0;for(let d=t;d<s;d+=t){let h=n[d],p=n[d+1];h<a&&(a=h),p<c&&(c=p),h>f&&(f=h),p>u&&(u=p)}l=Math.max(f-a,u-c),l=l!==0?32767/l:0}return Hs(r,o,t,a,c,l,0),o}function _d(n,e,t,i,s){let r;if(s===Ay(n,e,t,i)>0)for(let o=e;o<t;o+=i)r=ad(o/i|0,n[o],n[o+1],r);else for(let o=t-i;o>=e;o-=i)r=ad(o/i|0,n[o],n[o+1],r);return r&&Oi(r,r.next)&&(Xs(r),r=r.next),r}function jn(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Oi(t,t.next)||fe(t.prev,t,t.next)===0)){if(Xs(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Hs(n,e,t,i,s,r,o){if(!n)return;!o&&r&&by(n,i,s,r);let a=n;for(;n.prev!==n.next;){let c=n.prev,l=n.next;if(r?dy(n,i,s,r):hy(n)){e.push(c.i,n.i,l.i),Xs(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=py(jn(n),e),Hs(n,e,t,i,s,r,2)):o===2&&my(n,e,t,i,s,r):Hs(jn(n),e,t,i,s,r,1);break}}}function hy(n){let e=n.prev,t=n,i=n.next;if(fe(e,t,i)>=0)return!1;let s=e.x,r=t.x,o=i.x,a=e.y,c=t.y,l=i.y,f=Math.min(s,r,o),u=Math.min(a,c,l),d=Math.max(s,r,o),h=Math.max(a,c,l),p=i.next;for(;p!==e;){if(p.x>=f&&p.x<=d&&p.y>=u&&p.y<=h&&Ps(s,a,r,c,o,l,p.x,p.y)&&fe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function dy(n,e,t,i){let s=n.prev,r=n,o=n.next;if(fe(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,f=s.y,u=r.y,d=o.y,h=Math.min(a,c,l),p=Math.min(f,u,d),m=Math.max(a,c,l),g=Math.max(f,u,d),_=sc(h,p,e,t,i),y=sc(m,g,e,t,i),x=n.prevZ,w=n.nextZ;for(;x&&x.z>=_&&w&&w.z<=y;){if(x.x>=h&&x.x<=m&&x.y>=p&&x.y<=g&&x!==s&&x!==o&&Ps(a,f,c,u,l,d,x.x,x.y)&&fe(x.prev,x,x.next)>=0||(x=x.prevZ,w.x>=h&&w.x<=m&&w.y>=p&&w.y<=g&&w!==s&&w!==o&&Ps(a,f,c,u,l,d,w.x,w.y)&&fe(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;x&&x.z>=_;){if(x.x>=h&&x.x<=m&&x.y>=p&&x.y<=g&&x!==s&&x!==o&&Ps(a,f,c,u,l,d,x.x,x.y)&&fe(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;w&&w.z<=y;){if(w.x>=h&&w.x<=m&&w.y>=p&&w.y<=g&&w!==s&&w!==o&&Ps(a,f,c,u,l,d,w.x,w.y)&&fe(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function py(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Oi(i,s)&&bd(i,t,t.next,s)&&Ws(i,s)&&Ws(s,i)&&(e.push(i.i,t.i,s.i),Xs(t),Xs(t.next),t=n=s),t=t.next}while(t!==n);return jn(t)}function my(n,e,t,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Sy(o,a)){let c=Md(o,a);o=jn(o,o.next),c=jn(c,c.next),Hs(o,e,t,i,s,r,0),Hs(c,e,t,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function gy(n,e,t,i){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*i,c=r<o-1?e[r+1]*i:n.length,l=_d(n,a,c,i,!1);l===l.next&&(l.steiner=!0),s.push(wy(l))}s.sort(xy);for(let r=0;r<s.length;r++)t=yy(s[r],t);return t}function xy(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function yy(n,e){let t=_y(n,e);if(!t)return e;let i=Md(t,n);return jn(i,i.next),jn(t,t.next)}function _y(n,e){let t=e,i=n.x,s=n.y,r=-1/0,o;if(Oi(n,t))return t;do{if(Oi(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===i))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,f=1/0;t=o;do{if(i>=t.x&&t.x>=c&&i!==t.x&&vd(s<l?i:r,s,c,l,s<l?r:i,s,t.x,t.y)){let u=Math.abs(s-t.y)/(i-t.x);Ws(t,n)&&(u<f||u===f&&(t.x>o.x||t.x===o.x&&vy(o,t)))&&(o=t,f=u)}t=t.next}while(t!==a);return o}function vy(n,e){return fe(n.prev,n,e.prev)<0&&fe(e.next,n,n.next)<0}function by(n,e,t,i){let s=n;do s.z===0&&(s.z=sc(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,My(s)}function My(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let o=i,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,t*=2}while(e>1);return n}function sc(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function wy(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function vd(n,e,t,i,s,r,o,a){return(s-o)*(e-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(i-a)}function Ps(n,e,t,i,s,r,o,a){return!(n===o&&e===a)&&vd(n,e,t,i,s,r,o,a)}function Sy(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Ty(n,e)&&(Ws(n,e)&&Ws(e,n)&&Ey(n,e)&&(fe(n.prev,n,e.prev)||fe(n,e.prev,e))||Oi(n,e)&&fe(n.prev,n,n.next)>0&&fe(e.prev,e,e.next)>0)}function fe(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Oi(n,e){return n.x===e.x&&n.y===e.y}function bd(n,e,t,i){let s=xo(fe(n,e,t)),r=xo(fe(n,e,i)),o=xo(fe(t,i,n)),a=xo(fe(t,i,e));return!!(s!==r&&o!==a||s===0&&go(n,t,e)||r===0&&go(n,i,e)||o===0&&go(t,n,i)||a===0&&go(t,e,i))}function go(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function xo(n){return n>0?1:n<0?-1:0}function Ty(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&bd(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Ws(n,e){return fe(n.prev,n,n.next)<0?fe(n,e,n.next)>=0&&fe(n,n.prev,e)>=0:fe(n,e,n.prev)<0||fe(n,n.next,e)<0}function Ey(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Md(n,e){let t=rc(n.i,n.x,n.y),i=rc(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function ad(n,e,t,i){let s=rc(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Xs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function rc(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ay(n,e,t,i){let s=0;for(let r=e,o=t-i;r<t;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}function ld(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function cd(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}function Cy(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}function yo(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Ry(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var lc,cc,fc,uc,hc,dc,pc,mc,gc,bo,ki,Yl,fd,ud,hd,dd,pd,Us,Mo,_o,jl,Zl,$l,xc,ot,Jl,Kl,vo,Ql,Is,ec,Ui,ke,jh,md,yc,de,Q,yt,D,Ul,Zh,ne,zl,$h,Jh,Kh,gt,wi,wo,Yx,So,jx,Fl,zi,_n,jt,Et,ao,Si,Ti,Ei,mn,gn,Xn,Es,lo,co,qn,Zx,As,Bl,zs,Ze,Ai,At,$x,Jx,xn,fo,st,Qh,ed,Ns,To,Kx,td,Ci,Zt,uo,Cs,Qx,ey,nd,id,sd,rd,ty,Ri,Vl,Ct,xd,yn,ho,ce,Le,ye,po,ny,xt,Eo,Ao,te,iy,mt,Hl,Ii,rt,Rs,Te,_e,Jt,Kt,vn,Co,at,Ni,Ro,mo,Wl,Xl,ql,Ee,Fs,Io,Os,bn,Yn,Bs,Vs,ic,Po,Gs,Fi,oc,Di,Bi,Vi,qs,De,Lt,Zn,$n,ko,Lo,Do,lt,Mn,Uo,zo,No,Ys,wn,Fo,Oo,wd,Bo,bc,Iy,Mc,Py,ky,Ly,Dy,Uy,zy,Ny,ac,le,rw,wc=Z(()=>{/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */lc=0,cc=1,fc=2,uc=3,hc=4,dc=5,pc=6,mc=7,gc=300,bo=1e3,ki=1001,Yl=1002,fd=1006,ud=1008,hd=1009,dd=1015,pd=1023,Us=2300,Mo=2301,_o=2302,jl=2400,Zl=2401,$l=2402,xc="",ot="srgb",Jl="srgb-linear",Kl="linear",vo="srgb",Ql=35044,Is=2e3,ec=2001,Ui=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],jh=1234567,md=Math.PI/180,yc=180/Math.PI;de={DEG2RAD:md,RAD2DEG:yc,generateUUID:Gi,clamp:oe,euclideanModulo:_c,mapLinear:Ix,inverseLerp:Px,lerp:ks,damp:kx,pingpong:Lx,smoothstep:Dx,smootherstep:Ux,randInt:zx,randFloat:Nx,randFloatSpread:Fx,seededRandom:Ox,degToRad:Bx,radToDeg:Vx,isPowerOfTwo:Gx,ceilPowerOfTwo:Hx,floorPowerOfTwo:Wx,setQuaternionFromProperEuler:Xx,normalize:Be,denormalize:Pi},Q=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=oe(this.x,e.x,t.x),this.y=oe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=oe(this.x,e,t),this.y=oe(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(oe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},yt=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let c=i[s+0],l=i[s+1],f=i[s+2],u=i[s+3],d=r[o+0],h=r[o+1],p=r[o+2],m=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=f,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=h,e[t+2]=p,e[t+3]=m;return}if(u!==m||c!==d||l!==h||f!==p){let g=1-a,_=c*d+l*h+f*p+u*m,y=_>=0?1:-1,x=1-_*_;if(x>Number.EPSILON){let T=Math.sqrt(x),b=Math.atan2(T,_*y);g=Math.sin(g*b)/T,a=Math.sin(a*b)/T}let w=a*y;if(c=c*g+d*w,l=l*g+h*w,f=f*g+p*w,u=u*g+m*w,g===1-a){let T=1/Math.sqrt(c*c+l*l+f*f+u*u);c*=T,l*=T,f*=T,u*=T}}e[t]=c,e[t+1]=l,e[t+2]=f,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],c=i[s+1],l=i[s+2],f=i[s+3],u=r[o],d=r[o+1],h=r[o+2],p=r[o+3];return e[t]=a*p+f*u+c*h-l*d,e[t+1]=c*p+f*d+l*u-a*h,e[t+2]=l*p+f*h+a*d-c*u,e[t+3]=f*p-a*u-c*d-l*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),f=a(s/2),u=a(r/2),d=c(i/2),h=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=d*f*u+l*h*p,this._y=l*h*u-d*f*p,this._z=l*f*p+d*h*u,this._w=l*f*u-d*h*p;break;case"YXZ":this._x=d*f*u+l*h*p,this._y=l*h*u-d*f*p,this._z=l*f*p-d*h*u,this._w=l*f*u+d*h*p;break;case"ZXY":this._x=d*f*u-l*h*p,this._y=l*h*u+d*f*p,this._z=l*f*p+d*h*u,this._w=l*f*u-d*h*p;break;case"ZYX":this._x=d*f*u-l*h*p,this._y=l*h*u+d*f*p,this._z=l*f*p-d*h*u,this._w=l*f*u+d*h*p;break;case"YZX":this._x=d*f*u+l*h*p,this._y=l*h*u+d*f*p,this._z=l*f*p-d*h*u,this._w=l*f*u-d*h*p;break;case"XZY":this._x=d*f*u-l*h*p,this._y=l*h*u-d*f*p,this._z=l*f*p+d*h*u,this._w=l*f*u+d*h*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],f=t[6],u=t[10],d=i+a+u;if(d>0){let h=.5/Math.sqrt(d+1);this._w=.25/h,this._x=(f-c)*h,this._y=(r-l)*h,this._z=(o-s)*h}else if(i>a&&i>u){let h=2*Math.sqrt(1+i-a-u);this._w=(f-c)/h,this._x=.25*h,this._y=(s+o)/h,this._z=(r+l)/h}else if(a>u){let h=2*Math.sqrt(1+a-i-u);this._w=(r-l)/h,this._x=(s+o)/h,this._y=.25*h,this._z=(c+f)/h}else{let h=2*Math.sqrt(1+u-i-a);this._w=(o-s)/h,this._x=(r+l)/h,this._y=(c+f)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(oe(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,f=t._w;return this._x=i*f+o*a+s*l-r*c,this._y=s*f+o*c+r*a-i*l,this._z=r*f+o*l+i*c-s*a,this._w=o*f-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+i*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let h=1-t;return this._w=h*o+t*this._w,this._x=h*i+t*this._x,this._y=h*s+t*this._y,this._z=h*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),f=Math.atan2(l,a),u=Math.sin((1-t)*f)/l,d=Math.sin(t*f)/l;return this._w=o*u+this._w*d,this._x=i*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Zh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Zh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*i),f=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+c*l+o*u-a*f,this.y=i+c*f+a*l-r*u,this.z=s+c*u+r*f-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=oe(this.x,e.x,t.x),this.y=oe(this.y,e.y,t.y),this.z=oe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=oe(this.x,e,t),this.y=oe(this.y,e,t),this.z=oe(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ul.copy(this).projectOnVector(e),this.sub(Ul)}reflect(e){return this.sub(Ul.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(oe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ul=new D,Zh=new yt,ne=class n{constructor(e,t,i,s,r,o,a,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l)}set(e,t,i,s,r,o,a,c,l){let f=this.elements;return f[0]=e,f[1]=s,f[2]=a,f[3]=t,f[4]=r,f[5]=c,f[6]=i,f[7]=o,f[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],f=i[4],u=i[7],d=i[2],h=i[5],p=i[8],m=s[0],g=s[3],_=s[6],y=s[1],x=s[4],w=s[7],T=s[2],b=s[5],M=s[8];return r[0]=o*m+a*y+c*T,r[3]=o*g+a*x+c*b,r[6]=o*_+a*w+c*M,r[1]=l*m+f*y+u*T,r[4]=l*g+f*x+u*b,r[7]=l*_+f*w+u*M,r[2]=d*m+h*y+p*T,r[5]=d*g+h*x+p*b,r[8]=d*_+h*w+p*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],f=e[8];return t*o*f-t*a*l-i*r*f+i*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],f=e[8],u=f*o-a*l,d=a*c-f*r,h=l*r-o*c,p=t*u+i*d+s*h;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(s*l-f*i)*m,e[2]=(a*i-s*o)*m,e[3]=d*m,e[4]=(f*t-s*c)*m,e[5]=(s*r-a*t)*m,e[6]=h*m,e[7]=(i*c-l*t)*m,e[8]=(o*t-i*r)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(zl.makeScale(e,t)),this}rotate(e){return this.premultiply(zl.makeRotation(-e)),this}translate(e,t){return this.premultiply(zl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},zl=new ne;$h={};Jh=new ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Kh=new ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);gt=qx();wo=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{wi===void 0&&(wi=tc("canvas")),wi.width=e.width,wi.height=e.height;let s=wi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=wi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=tc("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=$t(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor($t(t[i]/255)*255):t[i]=$t(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Yx=0,So=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Yx++}),this.uuid=Gi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Nl(s[o].image)):r.push(Nl(s[o]))}else r=Nl(s);i.url=r}return t||(e.images[this.uuid]=i),i}};jx=0,Fl=new D,zi=class n extends Ui{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ki,s=ki,r=fd,o=ud,a=pd,c=hd,l=n.DEFAULT_ANISOTROPY,f=xc){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jx++}),this.uuid=Gi(),this.name="",this.source=new So(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Q(0,0),this.repeat=new Q(1,1),this.center=new Q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ne,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Fl).x}get height(){return this.source.getSize(Fl).y}get depth(){return this.source.getSize(Fl).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==gc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case bo:e.x=e.x-Math.floor(e.x);break;case ki:e.x=e.x<0?0:1;break;case Yl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case bo:e.y=e.y-Math.floor(e.y);break;case ki:e.y=e.y<0?0:1;break;case Yl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};zi.DEFAULT_IMAGE=null;zi.DEFAULT_MAPPING=gc;zi.DEFAULT_ANISOTROPY=1;_n=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Et.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Et.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Et.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Et):Et.fromBufferAttribute(r,o),Et.applyMatrix4(e.matrixWorld),this.expandByPoint(Et);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ao.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ao.copy(i.boundingBox)),ao.applyMatrix4(e.matrixWorld),this.union(ao)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Et),Et.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Es),lo.subVectors(this.max,Es),Si.subVectors(e.a,Es),Ti.subVectors(e.b,Es),Ei.subVectors(e.c,Es),mn.subVectors(Ti,Si),gn.subVectors(Ei,Ti),Xn.subVectors(Si,Ei);let t=[0,-mn.z,mn.y,0,-gn.z,gn.y,0,-Xn.z,Xn.y,mn.z,0,-mn.x,gn.z,0,-gn.x,Xn.z,0,-Xn.x,-mn.y,mn.x,0,-gn.y,gn.x,0,-Xn.y,Xn.x,0];return!Ol(t,Si,Ti,Ei,lo)||(t=[1,0,0,0,1,0,0,0,1],!Ol(t,Si,Ti,Ei,lo))?!1:(co.crossVectors(mn,gn),t=[co.x,co.y,co.z],Ol(t,Si,Ti,Ei,lo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Et).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Et).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(jt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),jt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),jt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),jt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),jt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),jt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),jt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),jt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(jt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},jt=[new D,new D,new D,new D,new D,new D,new D,new D],Et=new D,ao=new _n,Si=new D,Ti=new D,Ei=new D,mn=new D,gn=new D,Xn=new D,Es=new D,lo=new D,co=new D,qn=new D;Zx=new _n,As=new D,Bl=new D,zs=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Zx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;As.subVectors(e,this.center);let t=As.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(As,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Bl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(As.copy(e.center).add(Bl)),this.expandByPoint(As.copy(e.center).sub(Bl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ze=class n{constructor(e,t,i,s,r,o,a,c,l,f,u,d,h,p,m,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l,f,u,d,h,p,m,g)}set(e,t,i,s,r,o,a,c,l,f,u,d,h,p,m,g){let _=this.elements;return _[0]=e,_[4]=t,_[8]=i,_[12]=s,_[1]=r,_[5]=o,_[9]=a,_[13]=c,_[2]=l,_[6]=f,_[10]=u,_[14]=d,_[3]=h,_[7]=p,_[11]=m,_[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/Ai.setFromMatrixColumn(e,0).length(),r=1/Ai.setFromMatrixColumn(e,1).length(),o=1/Ai.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),f=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*f,h=o*u,p=a*f,m=a*u;t[0]=c*f,t[4]=-c*u,t[8]=l,t[1]=h+p*l,t[5]=d-m*l,t[9]=-a*c,t[2]=m-d*l,t[6]=p+h*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*f,h=c*u,p=l*f,m=l*u;t[0]=d+m*a,t[4]=p*a-h,t[8]=o*l,t[1]=o*u,t[5]=o*f,t[9]=-a,t[2]=h*a-p,t[6]=m+d*a,t[10]=o*c}else if(e.order==="ZXY"){let d=c*f,h=c*u,p=l*f,m=l*u;t[0]=d-m*a,t[4]=-o*u,t[8]=p+h*a,t[1]=h+p*a,t[5]=o*f,t[9]=m-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let d=o*f,h=o*u,p=a*f,m=a*u;t[0]=c*f,t[4]=p*l-h,t[8]=d*l+m,t[1]=c*u,t[5]=m*l+d,t[9]=h*l-p,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,h=o*l,p=a*c,m=a*l;t[0]=c*f,t[4]=m-d*u,t[8]=p*u+h,t[1]=u,t[5]=o*f,t[9]=-a*f,t[2]=-l*f,t[6]=h*u+p,t[10]=d-m*u}else if(e.order==="XZY"){let d=o*c,h=o*l,p=a*c,m=a*l;t[0]=c*f,t[4]=-u,t[8]=l*f,t[1]=d*u+m,t[5]=o*f,t[9]=h*u-p,t[2]=p*u-h,t[6]=a*f,t[10]=m*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose($x,e,Jx)}lookAt(e,t,i){let s=this.elements;return st.subVectors(e,t),st.lengthSq()===0&&(st.z=1),st.normalize(),xn.crossVectors(i,st),xn.lengthSq()===0&&(Math.abs(i.z)===1?st.x+=1e-4:st.z+=1e-4,st.normalize(),xn.crossVectors(i,st)),xn.normalize(),fo.crossVectors(st,xn),s[0]=xn.x,s[4]=fo.x,s[8]=st.x,s[1]=xn.y,s[5]=fo.y,s[9]=st.y,s[2]=xn.z,s[6]=fo.z,s[10]=st.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],f=i[1],u=i[5],d=i[9],h=i[13],p=i[2],m=i[6],g=i[10],_=i[14],y=i[3],x=i[7],w=i[11],T=i[15],b=s[0],M=s[4],E=s[8],R=s[12],A=s[1],C=s[5],v=s[9],S=s[13],I=s[2],k=s[6],U=s[10],N=s[14],z=s[3],B=s[7],H=s[11],Y=s[15];return r[0]=o*b+a*A+c*I+l*z,r[4]=o*M+a*C+c*k+l*B,r[8]=o*E+a*v+c*U+l*H,r[12]=o*R+a*S+c*N+l*Y,r[1]=f*b+u*A+d*I+h*z,r[5]=f*M+u*C+d*k+h*B,r[9]=f*E+u*v+d*U+h*H,r[13]=f*R+u*S+d*N+h*Y,r[2]=p*b+m*A+g*I+_*z,r[6]=p*M+m*C+g*k+_*B,r[10]=p*E+m*v+g*U+_*H,r[14]=p*R+m*S+g*N+_*Y,r[3]=y*b+x*A+w*I+T*z,r[7]=y*M+x*C+w*k+T*B,r[11]=y*E+x*v+w*U+T*H,r[15]=y*R+x*S+w*N+T*Y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],f=e[2],u=e[6],d=e[10],h=e[14],p=e[3],m=e[7],g=e[11],_=e[15];return p*(+r*c*u-s*l*u-r*a*d+i*l*d+s*a*h-i*c*h)+m*(+t*c*h-t*l*d+r*o*d-s*o*h+s*l*f-r*c*f)+g*(+t*l*u-t*a*h-r*o*u+i*o*h+r*a*f-i*l*f)+_*(-s*a*f-t*c*u+t*a*d+s*o*u-i*o*d+i*c*f)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],f=e[8],u=e[9],d=e[10],h=e[11],p=e[12],m=e[13],g=e[14],_=e[15],y=u*g*l-m*d*l+m*c*h-a*g*h-u*c*_+a*d*_,x=p*d*l-f*g*l-p*c*h+o*g*h+f*c*_-o*d*_,w=f*m*l-p*u*l+p*a*h-o*m*h-f*a*_+o*u*_,T=p*u*c-f*m*c-p*a*d+o*m*d+f*a*g-o*u*g,b=t*y+i*x+s*w+r*T;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/b;return e[0]=y*M,e[1]=(m*d*r-u*g*r-m*s*h+i*g*h+u*s*_-i*d*_)*M,e[2]=(a*g*r-m*c*r+m*s*l-i*g*l-a*s*_+i*c*_)*M,e[3]=(u*c*r-a*d*r-u*s*l+i*d*l+a*s*h-i*c*h)*M,e[4]=x*M,e[5]=(f*g*r-p*d*r+p*s*h-t*g*h-f*s*_+t*d*_)*M,e[6]=(p*c*r-o*g*r-p*s*l+t*g*l+o*s*_-t*c*_)*M,e[7]=(o*d*r-f*c*r+f*s*l-t*d*l-o*s*h+t*c*h)*M,e[8]=w*M,e[9]=(p*u*r-f*m*r-p*i*h+t*m*h+f*i*_-t*u*_)*M,e[10]=(o*m*r-p*a*r+p*i*l-t*m*l-o*i*_+t*a*_)*M,e[11]=(f*a*r-o*u*r-f*i*l+t*u*l+o*i*h-t*a*h)*M,e[12]=T*M,e[13]=(f*m*s-p*u*s+p*i*d-t*m*d-f*i*g+t*u*g)*M,e[14]=(p*a*s-o*m*s-p*i*c+t*m*c+o*i*g-t*a*g)*M,e[15]=(o*u*s-f*a*s+f*i*c-t*u*c-o*i*d+t*a*d)*M,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,c=e.z,l=r*o,f=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,f*a+i,f*c-s*o,0,l*c-s*a,f*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,f=o+o,u=a+a,d=r*l,h=r*f,p=r*u,m=o*f,g=o*u,_=a*u,y=c*l,x=c*f,w=c*u,T=i.x,b=i.y,M=i.z;return s[0]=(1-(m+_))*T,s[1]=(h+w)*T,s[2]=(p-x)*T,s[3]=0,s[4]=(h-w)*b,s[5]=(1-(d+_))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(p+x)*M,s[9]=(g-y)*M,s[10]=(1-(d+m))*M,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=Ai.set(s[0],s[1],s[2]).length(),o=Ai.set(s[4],s[5],s[6]).length(),a=Ai.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],At.copy(this);let l=1/r,f=1/o,u=1/a;return At.elements[0]*=l,At.elements[1]*=l,At.elements[2]*=l,At.elements[4]*=f,At.elements[5]*=f,At.elements[6]*=f,At.elements[8]*=u,At.elements[9]*=u,At.elements[10]*=u,t.setFromRotationMatrix(At),i.x=r,i.y=o,i.z=a,this}makePerspective(e,t,i,s,r,o,a=Is,c=!1){let l=this.elements,f=2*r/(t-e),u=2*r/(i-s),d=(t+e)/(t-e),h=(i+s)/(i-s),p,m;if(c)p=r/(o-r),m=o*r/(o-r);else if(a===Is)p=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===ec)p=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=f,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Is,c=!1){let l=this.elements,f=2/(t-e),u=2/(i-s),d=-(t+e)/(t-e),h=-(i+s)/(i-s),p,m;if(c)p=1/(o-r),m=o/(o-r);else if(a===Is)p=-2/(o-r),m=-(o+r)/(o-r);else if(a===ec)p=-1/(o-r),m=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=f,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=h,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Ai=new D,At=new Ze,$x=new D(0,0,0),Jx=new D(1,1,1),xn=new D,fo=new D,st=new D,Qh=new Ze,ed=new yt,Ns=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],f=s[9],u=s[2],d=s[6],h=s[10];switch(t){case"XYZ":this._y=Math.asin(oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,h),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,h),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,h),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,h),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(oe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,h));break;case"XZY":this._z=Math.asin(-oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-f,h),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Qh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Qh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ed.setFromEuler(this),this.setFromQuaternion(ed,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ns.DEFAULT_ORDER="XYZ";To=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Kx=0,td=new D,Ci=new yt,Zt=new Ze,uo=new D,Cs=new D,Qx=new D,ey=new yt,nd=new D(1,0,0),id=new D(0,1,0),sd=new D(0,0,1),rd={type:"added"},ty={type:"removed"},Ri={type:"childadded",child:null},Vl={type:"childremoved",child:null},Ct=class n extends Ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kx++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new D,t=new Ns,i=new yt,s=new D(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ze},normalMatrix:{value:new ne}}),this.matrix=new Ze,this.matrixWorld=new Ze,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new To,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ci.setFromAxisAngle(e,t),this.quaternion.multiply(Ci),this}rotateOnWorldAxis(e,t){return Ci.setFromAxisAngle(e,t),this.quaternion.premultiply(Ci),this}rotateX(e){return this.rotateOnAxis(nd,e)}rotateY(e){return this.rotateOnAxis(id,e)}rotateZ(e){return this.rotateOnAxis(sd,e)}translateOnAxis(e,t){return td.copy(e).applyQuaternion(this.quaternion),this.position.add(td.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(nd,e)}translateY(e){return this.translateOnAxis(id,e)}translateZ(e){return this.translateOnAxis(sd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Zt.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?uo.copy(e):uo.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Zt.lookAt(Cs,uo,this.up):Zt.lookAt(uo,Cs,this.up),this.quaternion.setFromRotationMatrix(Zt),s&&(Zt.extractRotation(s.matrixWorld),Ci.setFromRotationMatrix(Zt),this.quaternion.premultiply(Ci.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rd),Ri.child=e,this.dispatchEvent(Ri),Ri.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ty),Vl.child=e,this.dispatchEvent(Vl),Vl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Zt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Zt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Zt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rd),Ri.child=e,this.dispatchEvent(Ri),Ri.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cs,e,Qx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cs,ey,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,f=c.length;l<f;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),f=o(e.images),u=o(e.shapes),d=o(e.skeletons),h=o(e.animations),p=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),f.length>0&&(i.images=f),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),h.length>0&&(i.animations=h),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let c=[];for(let l in a){let f=a[l];delete f.metadata,c.push(f)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Ct.DEFAULT_UP=new D(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;xd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yn={h:0,s:0,l:0},ho={h:0,s:0,l:0};ce=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=gt.workingColorSpace){return this.r=e,this.g=t,this.b=i,gt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=gt.workingColorSpace){if(e=_c(e,1),t=oe(t,0,1),i=oe(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Gl(o,r,e+1/3),this.g=Gl(o,r,e),this.b=Gl(o,r,e-1/3)}return gt.colorSpaceToWorking(this,s),this}setStyle(e,t=ot){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ot){let i=xd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=$t(e.r),this.g=$t(e.g),this.b=$t(e.b),this}copyLinearToSRGB(e){return this.r=Li(e.r),this.g=Li(e.g),this.b=Li(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ot){return gt.workingToColorSpace(Le.copy(this),e),Math.round(oe(Le.r*255,0,255))*65536+Math.round(oe(Le.g*255,0,255))*256+Math.round(oe(Le.b*255,0,255))}getHexString(e=ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gt.workingColorSpace){gt.workingToColorSpace(Le.copy(this),t);let i=Le.r,s=Le.g,r=Le.b,o=Math.max(i,s,r),a=Math.min(i,s,r),c,l,f=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=f<=.5?u/(o+a):u/(2-o-a),o){case i:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-i)/u+2;break;case r:c=(i-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=f,e}getRGB(e,t=gt.workingColorSpace){return gt.workingToColorSpace(Le.copy(this),t),e.r=Le.r,e.g=Le.g,e.b=Le.b,e}getStyle(e=ot){gt.workingToColorSpace(Le.copy(this),e);let t=Le.r,i=Le.g,s=Le.b;return e!==ot?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(yn),this.setHSL(yn.h+e,yn.s+t,yn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(yn),e.getHSL(ho);let i=ks(yn.h,ho.h,t),s=ks(yn.s,ho.s,t),r=ks(yn.l,ho.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Le=new ce;ce.NAMES=xd;ye=new D,po=new Q,ny=0,xt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ny++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ql,this.updateRanges=[],this.gpuType=dd,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)po.fromBufferAttribute(this,t),po.applyMatrix3(e),this.setXY(t,po.x,po.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ye.fromBufferAttribute(this,t),ye.applyMatrix3(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ye.fromBufferAttribute(this,t),ye.applyMatrix4(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ye.fromBufferAttribute(this,t),ye.applyNormalMatrix(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ye.fromBufferAttribute(this,t),ye.transformDirection(e),this.setXYZ(t,ye.x,ye.y,ye.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Pi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Be(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Pi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Be(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Pi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Be(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Pi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Be(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Pi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Be(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Be(t,this.array),i=Be(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Be(t,this.array),i=Be(i,this.array),s=Be(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Be(t,this.array),i=Be(i,this.array),s=Be(s,this.array),r=Be(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ql&&(e.usage=this.usage),e}},Eo=class extends xt{constructor(e,t,i){super(new Uint16Array(e),t,i)}},Ao=class extends xt{constructor(e,t,i){super(new Uint32Array(e),t,i)}},te=class extends xt{constructor(e,t,i){super(new Float32Array(e),t,i)}},iy=0,mt=new Ze,Hl=new Ct,Ii=new D,rt=new _n,Rs=new _n,Te=new D,_e=class n extends Ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:iy++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(gd(e)?Ao:Eo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ne().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return mt.makeRotationFromQuaternion(e),this.applyMatrix4(mt),this}rotateX(e){return mt.makeRotationX(e),this.applyMatrix4(mt),this}rotateY(e){return mt.makeRotationY(e),this.applyMatrix4(mt),this}rotateZ(e){return mt.makeRotationZ(e),this.applyMatrix4(mt),this}translate(e,t,i){return mt.makeTranslation(e,t,i),this.applyMatrix4(mt),this}scale(e,t,i){return mt.makeScale(e,t,i),this.applyMatrix4(mt),this}lookAt(e){return Hl.lookAt(e),Hl.updateMatrix(),this.applyMatrix4(Hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ii).negate(),this.translate(Ii.x,Ii.y,Ii.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new te(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _n);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];rt.setFromBufferAttribute(r),this.morphTargetsRelative?(Te.addVectors(this.boundingBox.min,rt.min),this.boundingBox.expandByPoint(Te),Te.addVectors(this.boundingBox.max,rt.max),this.boundingBox.expandByPoint(Te)):(this.boundingBox.expandByPoint(rt.min),this.boundingBox.expandByPoint(rt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new zs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let i=this.boundingSphere.center;if(rt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Rs.setFromBufferAttribute(a),this.morphTargetsRelative?(Te.addVectors(rt.min,Rs.min),rt.expandByPoint(Te),Te.addVectors(rt.max,Rs.max),rt.expandByPoint(Te)):(rt.expandByPoint(Rs.min),rt.expandByPoint(Rs.max))}rt.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Te.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Te));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,f=a.count;l<f;l++)Te.fromBufferAttribute(a,l),c&&(Ii.fromBufferAttribute(e,l),Te.add(Ii)),s=Math.max(s,i.distanceToSquared(Te))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let E=0;E<i.count;E++)a[E]=new D,c[E]=new D;let l=new D,f=new D,u=new D,d=new Q,h=new Q,p=new Q,m=new D,g=new D;function _(E,R,A){l.fromBufferAttribute(i,E),f.fromBufferAttribute(i,R),u.fromBufferAttribute(i,A),d.fromBufferAttribute(r,E),h.fromBufferAttribute(r,R),p.fromBufferAttribute(r,A),f.sub(l),u.sub(l),h.sub(d),p.sub(d);let C=1/(h.x*p.y-p.x*h.y);isFinite(C)&&(m.copy(f).multiplyScalar(p.y).addScaledVector(u,-h.y).multiplyScalar(C),g.copy(u).multiplyScalar(h.x).addScaledVector(f,-p.x).multiplyScalar(C),a[E].add(m),a[R].add(m),a[A].add(m),c[E].add(g),c[R].add(g),c[A].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let E=0,R=y.length;E<R;++E){let A=y[E],C=A.start,v=A.count;for(let S=C,I=C+v;S<I;S+=3)_(e.getX(S+0),e.getX(S+1),e.getX(S+2))}let x=new D,w=new D,T=new D,b=new D;function M(E){T.fromBufferAttribute(s,E),b.copy(T);let R=a[E];x.copy(R),x.sub(T.multiplyScalar(T.dot(R))).normalize(),w.crossVectors(b,R);let C=w.dot(c[E])<0?-1:1;o.setXYZW(E,x.x,x.y,x.z,C)}for(let E=0,R=y.length;E<R;++E){let A=y[E],C=A.start,v=A.count;for(let S=C,I=C+v;S<I;S+=3)M(e.getX(S+0)),M(e.getX(S+1)),M(e.getX(S+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new xt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,h=i.count;d<h;d++)i.setXYZ(d,0,0,0);let s=new D,r=new D,o=new D,a=new D,c=new D,l=new D,f=new D,u=new D;if(e)for(let d=0,h=e.count;d<h;d+=3){let p=e.getX(d+0),m=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,m),o.fromBufferAttribute(t,g),f.subVectors(o,r),u.subVectors(s,r),f.cross(u),a.fromBufferAttribute(i,p),c.fromBufferAttribute(i,m),l.fromBufferAttribute(i,g),a.add(f),c.add(f),l.add(f),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(m,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,h=t.count;d<h;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),f.subVectors(o,r),u.subVectors(s,r),f.cross(u),i.setXYZ(d+0,f.x,f.y,f.z),i.setXYZ(d+1,f.x,f.y,f.z),i.setXYZ(d+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Te.fromBufferAttribute(e,t),Te.normalize(),e.setXYZ(t,Te.x,Te.y,Te.z)}toNonIndexed(){function e(a,c){let l=a.array,f=a.itemSize,u=a.normalized,d=new l.constructor(c.length*f),h=0,p=0;for(let m=0,g=c.length;m<g;m++){a.isInterleavedBufferAttribute?h=c[m]*a.data.stride+a.offset:h=c[m]*f;for(let _=0;_<f;_++)d[p++]=l[h++]}return new xt(d,f,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,i);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let f=0,u=l.length;f<u;f++){let d=l[f],h=e(d,i);c.push(h)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],f=[];for(let u=0,d=l.length;u<d;u++){let h=l[u];f.push(h.toJSON(e.data))}f.length>0&&(s[c]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let f=s[l];this.setAttribute(l,f.clone(t))}let r=e.morphAttributes;for(let l in r){let f=[],u=r[l];for(let d=0,h=u.length;d<h;d++)f.push(u[d].clone(t));this.morphAttributes[l]=f}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,f=o.length;l<f;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Jt=class n extends _e{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],f=[],u=[],d=0,h=0;p("z","y","x",-1,-1,i,t,e,o,r,0),p("z","y","x",1,-1,i,t,-e,o,r,1),p("x","z","y",1,1,e,i,t,s,o,2),p("x","z","y",1,-1,e,i,-t,s,o,3),p("x","y","z",1,-1,e,t,i,s,r,4),p("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new te(l,3)),this.setAttribute("normal",new te(f,3)),this.setAttribute("uv",new te(u,2));function p(m,g,_,y,x,w,T,b,M,E,R){let A=w/M,C=T/E,v=w/2,S=T/2,I=b/2,k=M+1,U=E+1,N=0,z=0,B=new D;for(let H=0;H<U;H++){let Y=H*C-S;for(let K=0;K<k;K++){let L=K*A-v;B[m]=L*y,B[g]=Y*x,B[_]=I,l.push(B.x,B.y,B.z),B[m]=0,B[g]=0,B[_]=b>0?1:-1,f.push(B.x,B.y,B.z),u.push(K/M),u.push(1-H/E),N+=1}}for(let H=0;H<E;H++)for(let Y=0;Y<M;Y++){let K=d+Y+k*H,L=d+Y+k*(H+1),W=d+(Y+1)+k*(H+1),ee=d+(Y+1)+k*H;c.push(K,L,ee),c.push(L,W,ee),z+=6}a.addGroup(h,z,R),h+=z,d+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};Kt=class n extends _e{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let f=[],u=[],d=[],h=[],p=0,m=[],g=i/2,_=0;y(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(f),this.setAttribute("position",new te(u,3)),this.setAttribute("normal",new te(d,3)),this.setAttribute("uv",new te(h,2));function y(){let w=new D,T=new D,b=0,M=(t-e)/i;for(let E=0;E<=r;E++){let R=[],A=E/r,C=A*(t-e)+e;for(let v=0;v<=s;v++){let S=v/s,I=S*c+a,k=Math.sin(I),U=Math.cos(I);T.x=C*k,T.y=-A*i+g,T.z=C*U,u.push(T.x,T.y,T.z),w.set(k,M,U).normalize(),d.push(w.x,w.y,w.z),h.push(S,1-A),R.push(p++)}m.push(R)}for(let E=0;E<s;E++)for(let R=0;R<r;R++){let A=m[R][E],C=m[R+1][E],v=m[R+1][E+1],S=m[R][E+1];(e>0||R!==0)&&(f.push(A,C,S),b+=3),(t>0||R!==r-1)&&(f.push(C,v,S),b+=3)}l.addGroup(_,b,0),_+=b}function x(w){let T=p,b=new Q,M=new D,E=0,R=w===!0?e:t,A=w===!0?1:-1;for(let v=1;v<=s;v++)u.push(0,g*A,0),d.push(0,A,0),h.push(.5,.5),p++;let C=p;for(let v=0;v<=s;v++){let I=v/s*c+a,k=Math.cos(I),U=Math.sin(I);M.x=R*U,M.y=g*A,M.z=R*k,u.push(M.x,M.y,M.z),d.push(0,A,0),b.x=k*.5+.5,b.y=U*.5*A+.5,h.push(b.x,b.y),p++}for(let v=0;v<s;v++){let S=T+v,I=C+v;w===!0?f.push(I,I+1,S):f.push(I+1,I,S),E+=3}l.addGroup(_,E,w===!0?1:2),_+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},vn=class n extends Kt{constructor(e=1,t=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Co=class n extends _e{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),l(i),f(),this.setAttribute("position",new te(r,3)),this.setAttribute("normal",new te(r.slice(),3)),this.setAttribute("uv",new te(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let x=new D,w=new D,T=new D;for(let b=0;b<t.length;b+=3)h(t[b+0],x),h(t[b+1],w),h(t[b+2],T),c(x,w,T,y)}function c(y,x,w,T){let b=T+1,M=[];for(let E=0;E<=b;E++){M[E]=[];let R=y.clone().lerp(w,E/b),A=x.clone().lerp(w,E/b),C=b-E;for(let v=0;v<=C;v++)v===0&&E===b?M[E][v]=R:M[E][v]=R.clone().lerp(A,v/C)}for(let E=0;E<b;E++)for(let R=0;R<2*(b-E)-1;R++){let A=Math.floor(R/2);R%2===0?(d(M[E][A+1]),d(M[E+1][A]),d(M[E][A])):(d(M[E][A+1]),d(M[E+1][A+1]),d(M[E+1][A]))}}function l(y){let x=new D;for(let w=0;w<r.length;w+=3)x.x=r[w+0],x.y=r[w+1],x.z=r[w+2],x.normalize().multiplyScalar(y),r[w+0]=x.x,r[w+1]=x.y,r[w+2]=x.z}function f(){let y=new D;for(let x=0;x<r.length;x+=3){y.x=r[x+0],y.y=r[x+1],y.z=r[x+2];let w=g(y)/2/Math.PI+.5,T=_(y)/Math.PI+.5;o.push(w,1-T)}p(),u()}function u(){for(let y=0;y<o.length;y+=6){let x=o[y+0],w=o[y+2],T=o[y+4],b=Math.max(x,w,T),M=Math.min(x,w,T);b>.9&&M<.1&&(x<.2&&(o[y+0]+=1),w<.2&&(o[y+2]+=1),T<.2&&(o[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function h(y,x){let w=y*3;x.x=e[w+0],x.y=e[w+1],x.z=e[w+2]}function p(){let y=new D,x=new D,w=new D,T=new D,b=new Q,M=new Q,E=new Q;for(let R=0,A=0;R<r.length;R+=9,A+=6){y.set(r[R+0],r[R+1],r[R+2]),x.set(r[R+3],r[R+4],r[R+5]),w.set(r[R+6],r[R+7],r[R+8]),b.set(o[A+0],o[A+1]),M.set(o[A+2],o[A+3]),E.set(o[A+4],o[A+5]),T.copy(y).add(x).add(w).divideScalar(3);let C=g(T);m(b,A+0,y,C),m(M,A+2,x,C),m(E,A+4,w,C)}}function m(y,x,w,T){T<0&&y.x===1&&(o[x]=y.x-1),w.x===0&&w.z===0&&(o[x]=T/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function _(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}},at=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);let f=i[s],d=i[s+1]-f,h=(o-f)/d;return(s+h)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new Q:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new D,s=[],r=[],o=[],a=new D,c=new Ze;for(let h=0;h<=e;h++){let p=h/e;s[h]=this.getTangentAt(p,new D)}r[0]=new D,o[0]=new D;let l=Number.MAX_VALUE,f=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);f<=l&&(l=f,i.set(1,0,0)),u<=l&&(l=u,i.set(0,1,0)),d<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let h=1;h<=e;h++){if(r[h]=r[h-1].clone(),o[h]=o[h-1].clone(),a.crossVectors(s[h-1],s[h]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(oe(s[h-1].dot(s[h]),-1,1));r[h].applyMatrix4(c.makeRotationAxis(a,p))}o[h].crossVectors(s[h],r[h])}if(t===!0){let h=Math.acos(oe(r[0].dot(r[e]),-1,1));h/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(h=-h);for(let p=1;p<=e;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],h*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ni=class extends at{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new Q){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let f=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,h=l-this.aY;c=d*f-h*u+this.aX,l=d*u+h*f+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ro=class extends Ni{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};mo=new D,Wl=new vc,Xl=new vc,ql=new vc,Ee=class extends at{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new D){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,f;this.closed||a>0?l=s[(a-1)%r]:(mo.subVectors(s[0],s[1]).add(s[0]),l=mo);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?f=s[(a+2)%r]:(mo.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=mo),this.curveType==="centripetal"||this.curveType==="chordal"){let h=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(u),h),m=Math.pow(u.distanceToSquared(d),h),g=Math.pow(d.distanceToSquared(f),h);m<1e-4&&(m=1),p<1e-4&&(p=m),g<1e-4&&(g=m),Wl.initNonuniformCatmullRom(l.x,u.x,d.x,f.x,p,m,g),Xl.initNonuniformCatmullRom(l.y,u.y,d.y,f.y,p,m,g),ql.initNonuniformCatmullRom(l.z,u.z,d.z,f.z,p,m,g)}else this.curveType==="catmullrom"&&(Wl.initCatmullRom(l.x,u.x,d.x,f.x,this.tension),Xl.initCatmullRom(l.y,u.y,d.y,f.y,this.tension),ql.initCatmullRom(l.z,u.z,d.z,f.z,this.tension));return i.set(Wl.calc(c),Xl.calc(c),ql.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};Fs=class extends at{constructor(e=new Q,t=new Q,i=new Q,s=new Q){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Q){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ds(e,s.x,r.x,o.x,a.x),Ds(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Io=class extends at{constructor(e=new D,t=new D,i=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new D){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ds(e,s.x,r.x,o.x,a.x),Ds(e,s.y,r.y,o.y,a.y),Ds(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Os=class extends at{constructor(e=new Q,t=new Q){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Q){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bn=class extends at{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Yn=class extends at{constructor(e=new Q,t=new Q,i=new Q){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Q){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(Ls(e,s.x,r.x,o.x),Ls(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bs=class extends at{constructor(e=new D,t=new D,i=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new D){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(Ls(e,s.x,r.x,o.x),Ls(e,s.y,r.y,o.y),Ls(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vs=class extends at{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Q){let i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],f=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return i.set(od(a,c.x,l.x,f.x,u.x),od(a,c.y,l.y,f.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Q().fromArray(s))}return this}},ic=Object.freeze({__proto__:null,ArcCurve:Ro,CatmullRomCurve3:Ee,CubicBezierCurve:Fs,CubicBezierCurve3:Io,EllipseCurve:Ni,LineCurve:Os,LineCurve3:bn,QuadraticBezierCurve:Yn,QuadraticBezierCurve3:Bs,SplineCurve:Vs}),Po=class extends at{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ic[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let f=c[l];i&&i.equals(f)||(t.push(f),i=f)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new ic[s.type]().fromJSON(s))}return this}},Gs=class extends Po{constructor(e){super(),this.type="Path",this.currentPoint=new Q,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Os(this.currentPoint.clone(),new Q(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Yn(this.currentPoint.clone(),new Q(e,t),new Q(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,o){let a=new Fs(this.currentPoint.clone(),new Q(e,t),new Q(i,s),new Q(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Vs(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,i,s,r,o),this}absarc(e,t,i,s,r,o){return this.absellipse(e,t,i,i,s,r,o),this}ellipse(e,t,i,s,r,o,a,c){let l=this.currentPoint.x,f=this.currentPoint.y;return this.absellipse(e+l,t+f,i,s,r,o,a,c),this}absellipse(e,t,i,s,r,o,a,c){let l=new Ni(e,t,i,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let f=l.getPoint(1);return this.currentPoint.copy(f),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Fi=class extends Gs{constructor(e){super(e),this.uuid=Gi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new Gs().fromJSON(s))}return this}};oc=class{static triangulate(e,t,i=2){return uy(e,t,i)}},Di=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];ld(e),cd(i,e);let o=e.length;t.forEach(ld);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,cd(i,t[c]);let a=oc.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};Bi=class n extends Co{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Vi=class n extends _e{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),c=Math.floor(s),l=a+1,f=c+1,u=e/a,d=t/c,h=[],p=[],m=[],g=[];for(let _=0;_<f;_++){let y=_*d-o;for(let x=0;x<l;x++){let w=x*u-r;p.push(w,-y,0),m.push(0,0,1),g.push(x/a),g.push(1-_/c)}}for(let _=0;_<c;_++)for(let y=0;y<a;y++){let x=y+l*_,w=y+l*(_+1),T=y+1+l*(_+1),b=y+1+l*_;h.push(x,w,b),h.push(w,T,b)}this.setIndex(h),this.setAttribute("position",new te(p,3)),this.setAttribute("normal",new te(m,3)),this.setAttribute("uv",new te(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},qs=class n extends _e{constructor(e=new Fi([new Q(0,.5),new Q(-.5,-.5),new Q(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let f=0;f<e.length;f++)l(e[f]),this.addGroup(a,c,f),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new te(s,3)),this.setAttribute("normal",new te(r,3)),this.setAttribute("uv",new te(o,2));function l(f){let u=s.length/3,d=f.extractPoints(t),h=d.shape,p=d.holes;Di.isClockWise(h)===!1&&(h=h.reverse());for(let g=0,_=p.length;g<_;g++){let y=p[g];Di.isClockWise(y)===!0&&(p[g]=y.reverse())}let m=Di.triangulateShape(h,p);for(let g=0,_=p.length;g<_;g++){let y=p[g];h=h.concat(y)}for(let g=0,_=h.length;g<_;g++){let y=h[g];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let g=0,_=m.length;g<_;g++){let y=m[g],x=y[0]+u,w=y[1]+u,T=y[2]+u;i.push(x,w,T),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Cy(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let o=t[e.shapes[s]];i.push(o)}return new n(i,e.curveSegments)}};De=class n extends _e{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let c=Math.min(o+a,Math.PI),l=0,f=[],u=new D,d=new D,h=[],p=[],m=[],g=[];for(let _=0;_<=i;_++){let y=[],x=_/i,w=0;_===0&&o===0?w=.5/t:_===i&&c===Math.PI&&(w=-.5/t);for(let T=0;T<=t;T++){let b=T/t;u.x=-e*Math.cos(s+b*r)*Math.sin(o+x*a),u.y=e*Math.cos(o+x*a),u.z=e*Math.sin(s+b*r)*Math.sin(o+x*a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),g.push(b+w,1-x),y.push(l++)}f.push(y)}for(let _=0;_<i;_++)for(let y=0;y<t;y++){let x=f[_][y+1],w=f[_][y],T=f[_+1][y],b=f[_+1][y+1];(_!==0||o>0)&&h.push(x,w,b),(_!==i-1||c<Math.PI)&&h.push(w,T,b)}this.setIndex(h),this.setAttribute("position",new te(p,3)),this.setAttribute("normal",new te(m,3)),this.setAttribute("uv",new te(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},Lt=class n extends _e{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],c=[],l=[],f=new D,u=new D,d=new D;for(let h=0;h<=i;h++)for(let p=0;p<=s;p++){let m=p/s*r,g=h/i*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(m),u.y=(e+t*Math.cos(g))*Math.sin(m),u.z=t*Math.sin(g),a.push(u.x,u.y,u.z),f.x=e*Math.cos(m),f.y=e*Math.sin(m),d.subVectors(u,f).normalize(),c.push(d.x,d.y,d.z),l.push(p/s),l.push(h/i)}for(let h=1;h<=i;h++)for(let p=1;p<=s;p++){let m=(s+1)*h+p-1,g=(s+1)*(h-1)+p-1,_=(s+1)*(h-1)+p,y=(s+1)*h+p;o.push(m,g,y),o.push(g,_,y)}this.setIndex(o),this.setAttribute("position",new te(a,3)),this.setAttribute("normal",new te(c,3)),this.setAttribute("uv",new te(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},Zn=class n extends _e{constructor(e=new Bs(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),t=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new D,c=new D,l=new Q,f=new D,u=[],d=[],h=[],p=[];m(),this.setIndex(p),this.setAttribute("position",new te(u,3)),this.setAttribute("normal",new te(d,3)),this.setAttribute("uv",new te(h,2));function m(){for(let x=0;x<t;x++)g(x);g(r===!1?t:0),y(),_()}function g(x){f=e.getPointAt(x/t,f);let w=o.normals[x],T=o.binormals[x];for(let b=0;b<=s;b++){let M=b/s*Math.PI*2,E=Math.sin(M),R=-Math.cos(M);c.x=R*w.x+E*T.x,c.y=R*w.y+E*T.y,c.z=R*w.z+E*T.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=f.x+i*c.x,a.y=f.y+i*c.y,a.z=f.z+i*c.z,u.push(a.x,a.y,a.z)}}function _(){for(let x=1;x<=t;x++)for(let w=1;w<=s;w++){let T=(s+1)*(x-1)+(w-1),b=(s+1)*x+(w-1),M=(s+1)*x+w,E=(s+1)*(x-1)+w;p.push(T,b,E),p.push(b,M,E)}}function y(){for(let x=0;x<=t;x++)for(let w=0;w<=s;w++)l.x=x/t,l.y=w/s,h.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new n(new ic[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};$n=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ko=class extends $n{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jl,endingEnd:jl}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Zl:r=e,a=2*t-i;break;case $l:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(c===void 0)switch(this.getSettings_().endingEnd){case Zl:o=e,c=2*i-t;break;case $l:o=1,c=i+s[1]-s[0];break;default:o=e-1,c=t}let l=(i-t)*.5,f=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-i),this._offsetPrev=r*f,this._offsetNext=o*f}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,f=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,h=this._weightNext,p=(i-t)/(s-t),m=p*p,g=m*p,_=-d*g+2*d*m-d*p,y=(1+d)*g+(-1.5-2*d)*m+(-.5+d)*p+1,x=(-1-h)*g+(1.5+h)*m+.5*p,w=h*g-h*m;for(let T=0;T!==a;++T)r[T]=_*o[f+T]+y*o[l+T]+x*o[c+T]+w*o[u+T];return r}},Lo=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,f=(i-t)/(s-t),u=1-f;for(let d=0;d!==a;++d)r[d]=o[l+d]*u+o[c+d]*f;return r}},Do=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},lt=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=yo(t,this.TimeBufferType),this.values=yo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:yo(e.times,Array),values:yo(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Do(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Lo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ko(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Us:t=this.InterpolantFactoryMethodDiscrete;break;case Mo:t=this.InterpolantFactoryMethodLinear;break;case _o:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Us;case this.InterpolantFactoryMethodLinear:return Mo;case this.InterpolantFactoryMethodSmooth:return _o}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=i[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&Ry(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===_o,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],f=e[a+1];if(l!==f&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*i,d=u-i,h=u+i;for(let p=0;p!==i;++p){let m=t[u+p];if(m!==t[d+p]||m!==t[h+p]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*i,d=o*i;for(let h=0;h!==i;++h)t[d+h]=t[u+h]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,c=o*i,l=0;l!==i;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};lt.prototype.ValueTypeName="";lt.prototype.TimeBufferType=Float32Array;lt.prototype.ValueBufferType=Float32Array;lt.prototype.DefaultInterpolation=Mo;Mn=class extends lt{constructor(e,t,i){super(e,t,i)}};Mn.prototype.ValueTypeName="bool";Mn.prototype.ValueBufferType=Array;Mn.prototype.DefaultInterpolation=Us;Mn.prototype.InterpolantFactoryMethodLinear=void 0;Mn.prototype.InterpolantFactoryMethodSmooth=void 0;Uo=class extends lt{constructor(e,t,i,s){super(e,t,i,s)}};Uo.prototype.ValueTypeName="color";zo=class extends lt{constructor(e,t,i,s){super(e,t,i,s)}};zo.prototype.ValueTypeName="number";No=class extends $n{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(i-t)/(s-t),l=e*a;for(let f=l+a;l!==f;l+=4)yt.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ys=class extends lt{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new No(this.times,this.values,this.getValueSize(),e)}};Ys.prototype.ValueTypeName="quaternion";Ys.prototype.InterpolantFactoryMethodSmooth=void 0;wn=class extends lt{constructor(e,t,i){super(e,t,i)}};wn.prototype.ValueTypeName="string";wn.prototype.ValueBufferType=Array;wn.prototype.DefaultInterpolation=Us;wn.prototype.InterpolantFactoryMethodLinear=void 0;wn.prototype.InterpolantFactoryMethodSmooth=void 0;Fo=class extends lt{constructor(e,t,i,s){super(e,t,i,s)}};Fo.prototype.ValueTypeName="vector";Oo=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.abortController=new AbortController,this.itemStart=function(f){a++,r===!1&&s.onStart!==void 0&&s.onStart(f,o,a),r=!0},this.itemEnd=function(f){o++,s.onProgress!==void 0&&s.onProgress(f,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return c?c(f):f},this.setURLModifier=function(f){return c=f,this},this.addHandler=function(f,u){return l.push(f,u),this},this.removeHandler=function(f){let u=l.indexOf(f);return u!==-1&&l.splice(u,2),this},this.getHandler=function(f){for(let u=0,d=l.length;u<d;u+=2){let h=l[u],p=l[u+1];if(h.global&&(h.lastIndex=0),h.test(f))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},wd=new Oo,Bo=class{constructor(e){this.manager=e!==void 0?e:wd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Bo.DEFAULT_MATERIAL_NAME="__DEFAULT";bc="\\[\\]\\.:\\/",Iy=new RegExp("["+bc+"]","g"),Mc="[^"+bc+"]",Py="[^"+bc.replace("\\.","")+"]",ky=/((?:WC+[\/:])*)/.source.replace("WC",Mc),Ly=/(WCOD+)?/.source.replace("WCOD",Py),Dy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Mc),Uy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Mc),zy=new RegExp("^"+ky+Ly+Dy+Uy+"$"),Ny=["material","materials","bones","map"],ac=class{constructor(e,t,i){let s=i||le.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},le=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Iy,"")}static parseTrackName(e){let t=zy.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Ny.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=i(a.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===l){l=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};le.Composite=ac;le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};le.prototype.GetterByBindingType=[le.prototype._getValue_direct,le.prototype._getValue_array,le.prototype._getValue_arrayElement,le.prototype._getValue_toArray];le.prototype.SetterByBindingTypeAndVersioning=[[le.prototype._setValue_direct,le.prototype._setValue_direct_setNeedsUpdate,le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[le.prototype._setValue_array,le.prototype._setValue_array_setNeedsUpdate,le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[le.prototype._setValue_arrayElement,le.prototype._setValue_arrayElement_setNeedsUpdate,le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[le.prototype._setValue_fromArray,le.prototype._setValue_fromArray_setNeedsUpdate,le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];rw=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180")});var Yy,jy,Zy,$y,Jy,Ky,Qy,e_,t_,n_,i_,s_,r_,o_,a_,l_,c_,f_,u_,h_,d_,p_,m_,g_,x_,y_,__,v_,b_,M_,w_,S_,T_,E_,A_,C_,R_,I_,P_,k_,L_,D_,U_,z_,N_,F_,O_,B_,V_,G_,H_,W_,X_,q_,Y_,j_,Z_,$_,J_,K_,Q_,e2,t2,n2,i2,s2,r2,o2,a2,l2,c2,f2,u2,h2,d2,p2,m2,g2,x2,y2,_2,v2,b2,M2,w2,S2,T2,E2,A2,C2,R2,I2,P2,k2,L2,D2,U2,z2,N2,F2,O2,B2,V2,G2,H2,W2,X2,q2,Y2,j2,Z2,$2,J2,K2,Q2,ev,tv,nv,iv,sv,rv,ov,av,lv,cv,fv,uv,hv,dv,pv,mv,gv,xv,yv,_v,vv,bv,Mv,wv,Sv,Tv,se,j,Sd,Jn,Hi,jA,ZA,$A,JA,KA,Re=Z(()=>{wc();wc();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */Yy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jy=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Zy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$y=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ky=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qy=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,e_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,t_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,n_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,i_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,s_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,r_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,o_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,a_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,l_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,c_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,f_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,u_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,h_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,d_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,p_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,m_=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,g_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,x_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,y_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,__=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,v_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,b_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,M_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,w_="gl_FragColor = linearToOutputTexel( gl_FragColor );",S_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,T_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,E_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,A_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,C_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,R_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,I_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,P_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,k_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,L_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,D_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,U_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,z_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,N_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,F_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,O_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,B_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,V_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,G_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,H_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,W_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,X_=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,q_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Y_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,j_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Z_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,J_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,K_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Q_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,e2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,t2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,n2=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,i2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,s2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,r2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,o2=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,a2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,l2=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,c2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,u2=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,h2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,d2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,p2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,m2=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,g2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,x2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,y2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,_2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,v2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,b2=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,M2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,w2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,S2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,T2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,E2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,A2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,C2=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,R2=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,I2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,P2=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,k2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,L2=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,D2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,U2=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,z2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,N2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,F2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,O2=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,B2=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,V2=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,G2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,H2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,W2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,X2=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,q2=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Y2=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Z2=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,J2=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,K2=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Q2=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ev=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,tv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,nv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,iv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ov=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,av=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,uv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,dv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_v=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,bv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Mv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Sv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,se={alphahash_fragment:Yy,alphahash_pars_fragment:jy,alphamap_fragment:Zy,alphamap_pars_fragment:$y,alphatest_fragment:Jy,alphatest_pars_fragment:Ky,aomap_fragment:Qy,aomap_pars_fragment:e_,batching_pars_vertex:t_,batching_vertex:n_,begin_vertex:i_,beginnormal_vertex:s_,bsdfs:r_,iridescence_fragment:o_,bumpmap_pars_fragment:a_,clipping_planes_fragment:l_,clipping_planes_pars_fragment:c_,clipping_planes_pars_vertex:f_,clipping_planes_vertex:u_,color_fragment:h_,color_pars_fragment:d_,color_pars_vertex:p_,color_vertex:m_,common:g_,cube_uv_reflection_fragment:x_,defaultnormal_vertex:y_,displacementmap_pars_vertex:__,displacementmap_vertex:v_,emissivemap_fragment:b_,emissivemap_pars_fragment:M_,colorspace_fragment:w_,colorspace_pars_fragment:S_,envmap_fragment:T_,envmap_common_pars_fragment:E_,envmap_pars_fragment:A_,envmap_pars_vertex:C_,envmap_physical_pars_fragment:O_,envmap_vertex:R_,fog_vertex:I_,fog_pars_vertex:P_,fog_fragment:k_,fog_pars_fragment:L_,gradientmap_pars_fragment:D_,lightmap_pars_fragment:U_,lights_lambert_fragment:z_,lights_lambert_pars_fragment:N_,lights_pars_begin:F_,lights_toon_fragment:B_,lights_toon_pars_fragment:V_,lights_phong_fragment:G_,lights_phong_pars_fragment:H_,lights_physical_fragment:W_,lights_physical_pars_fragment:X_,lights_fragment_begin:q_,lights_fragment_maps:Y_,lights_fragment_end:j_,logdepthbuf_fragment:Z_,logdepthbuf_pars_fragment:$_,logdepthbuf_pars_vertex:J_,logdepthbuf_vertex:K_,map_fragment:Q_,map_pars_fragment:e2,map_particle_fragment:t2,map_particle_pars_fragment:n2,metalnessmap_fragment:i2,metalnessmap_pars_fragment:s2,morphinstance_vertex:r2,morphcolor_vertex:o2,morphnormal_vertex:a2,morphtarget_pars_vertex:l2,morphtarget_vertex:c2,normal_fragment_begin:f2,normal_fragment_maps:u2,normal_pars_fragment:h2,normal_pars_vertex:d2,normal_vertex:p2,normalmap_pars_fragment:m2,clearcoat_normal_fragment_begin:g2,clearcoat_normal_fragment_maps:x2,clearcoat_pars_fragment:y2,iridescence_pars_fragment:_2,opaque_fragment:v2,packing:b2,premultiplied_alpha_fragment:M2,project_vertex:w2,dithering_fragment:S2,dithering_pars_fragment:T2,roughnessmap_fragment:E2,roughnessmap_pars_fragment:A2,shadowmap_pars_fragment:C2,shadowmap_pars_vertex:R2,shadowmap_vertex:I2,shadowmask_pars_fragment:P2,skinbase_vertex:k2,skinning_pars_vertex:L2,skinning_vertex:D2,skinnormal_vertex:U2,specularmap_fragment:z2,specularmap_pars_fragment:N2,tonemapping_fragment:F2,tonemapping_pars_fragment:O2,transmission_fragment:B2,transmission_pars_fragment:V2,uv_pars_fragment:G2,uv_pars_vertex:H2,uv_vertex:W2,worldpos_vertex:X2,background_vert:q2,background_frag:Y2,backgroundCube_vert:j2,backgroundCube_frag:Z2,cube_vert:$2,cube_frag:J2,depth_vert:K2,depth_frag:Q2,distanceRGBA_vert:ev,distanceRGBA_frag:tv,equirect_vert:nv,equirect_frag:iv,linedashed_vert:sv,linedashed_frag:rv,meshbasic_vert:ov,meshbasic_frag:av,meshlambert_vert:lv,meshlambert_frag:cv,meshmatcap_vert:fv,meshmatcap_frag:uv,meshnormal_vert:hv,meshnormal_frag:dv,meshphong_vert:pv,meshphong_frag:mv,meshphysical_vert:gv,meshphysical_frag:xv,meshtoon_vert:yv,meshtoon_frag:_v,points_vert:vv,points_frag:bv,shadow_vert:Mv,shadow_frag:wv,sprite_vert:Sv,sprite_frag:Tv},j={common:{diffuse:{value:new ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ne},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ne}},envmap:{envMap:{value:null},envMapRotation:{value:new ne},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ne},normalScale:{value:new Q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0},uvTransform:{value:new ne}},sprite:{diffuse:{value:new ce(16777215)},opacity:{value:1},center:{value:new Q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ne},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0}}},Sd={basic:{uniforms:Ve([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.fog]),vertexShader:se.meshbasic_vert,fragmentShader:se.meshbasic_frag},lambert:{uniforms:Ve([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.fog,j.lights,{emissive:{value:new ce(0)}}]),vertexShader:se.meshlambert_vert,fragmentShader:se.meshlambert_frag},phong:{uniforms:Ve([j.common,j.specularmap,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.fog,j.lights,{emissive:{value:new ce(0)},specular:{value:new ce(1118481)},shininess:{value:30}}]),vertexShader:se.meshphong_vert,fragmentShader:se.meshphong_frag},standard:{uniforms:Ve([j.common,j.envmap,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.roughnessmap,j.metalnessmap,j.fog,j.lights,{emissive:{value:new ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag},toon:{uniforms:Ve([j.common,j.aomap,j.lightmap,j.emissivemap,j.bumpmap,j.normalmap,j.displacementmap,j.gradientmap,j.fog,j.lights,{emissive:{value:new ce(0)}}]),vertexShader:se.meshtoon_vert,fragmentShader:se.meshtoon_frag},matcap:{uniforms:Ve([j.common,j.bumpmap,j.normalmap,j.displacementmap,j.fog,{matcap:{value:null}}]),vertexShader:se.meshmatcap_vert,fragmentShader:se.meshmatcap_frag},points:{uniforms:Ve([j.points,j.fog]),vertexShader:se.points_vert,fragmentShader:se.points_frag},dashed:{uniforms:Ve([j.common,j.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:se.linedashed_vert,fragmentShader:se.linedashed_frag},depth:{uniforms:Ve([j.common,j.displacementmap]),vertexShader:se.depth_vert,fragmentShader:se.depth_frag},normal:{uniforms:Ve([j.common,j.bumpmap,j.normalmap,j.displacementmap,{opacity:{value:1}}]),vertexShader:se.meshnormal_vert,fragmentShader:se.meshnormal_frag},sprite:{uniforms:Ve([j.sprite,j.fog]),vertexShader:se.sprite_vert,fragmentShader:se.sprite_frag},background:{uniforms:{uvTransform:{value:new ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:se.background_vert,fragmentShader:se.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ne}},vertexShader:se.backgroundCube_vert,fragmentShader:se.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:se.cube_vert,fragmentShader:se.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:se.equirect_vert,fragmentShader:se.equirect_frag},distanceRGBA:{uniforms:Ve([j.common,j.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:se.distanceRGBA_vert,fragmentShader:se.distanceRGBA_frag},shadow:{uniforms:Ve([j.lights,j.fog,{color:{value:new ce(0)},opacity:{value:1}}]),vertexShader:se.shadow_vert,fragmentShader:se.shadow_frag}};Sd.physical={uniforms:Ve([Sd.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ne},clearcoatNormalScale:{value:new Q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ne},sheen:{value:0},sheenColor:{value:new ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ne},transmissionSamplerSize:{value:new Q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ne},attenuationDistance:{value:0},attenuationColor:{value:new ce(0)},specularColor:{value:new ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ne},anisotropyVector:{value:new Q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ne}}]),vertexShader:se.meshphysical_vert,fragmentShader:se.meshphysical_frag};Jn=(1+Math.sqrt(5))/2,Hi=1/Jn,jA=[new D(-Jn,Hi,0),new D(Jn,Hi,0),new D(-Hi,0,Jn),new D(Hi,0,Jn),new D(0,Jn,-Hi),new D(0,Jn,Hi),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],ZA=new Float32Array(16),$A=new Float32Array(9),JA=new Float32Array(4),KA={[lc]:cc,[fc]:pc,[hc]:mc,[uc]:dc,[cc]:lc,[pc]:fc,[mc]:hc,[dc]:uc}});var t5,Ev,n5,Tc=Z(()=>{Se();t5=Math.PI/180,Ev=[24,36,48,72,106],n5=Ev.length});function Vo(n,e,t){let i=je((t-n)/(e-n),0,1);return i*i*(3-2*i)}function Kn(n,e){let[t,i,s,r]=Oe.lake;return 1-Vo(.87,.96,((n-t)*2/s)**2+((e-i)*2/r)**2)}function kd(n,e){if(n<=-62||n>=-30||e<=-56||e>=-10)return 0;let t=(e+54)/44;return(1-Vo(7.8,16,Rv(n+46)))*Vo(-56,-49,e)*(1-Vo(.006,.995,t))*6.12}var Av,Rd,Cv,Rv,a5,Id,Pd,Go,ve,Ld,Ie=Z(()=>{Se();Tc();({sin:Av,cos:Rd,PI:Cv,abs:Rv,hypot:a5}=Math);Id={name:"\u53CC\u677F\u96EA\u5761",x:-46,z:-48.3,yaw:Cv-.032,tilt:.174,friend:[-48.04,-43.59]},Pd={name:"\u7AD9\u53F0\u5C0F\u6A58",x:22.65,z:122.861,yaw:.541,tilt:.382,friend:[23.59,125.96]},Go=[-1,1].flatMap(n=>Array.from({length:13},(e,t)=>{let i=4.28+3.17*(.5+.5*Rd(4.61*t+n))+t%3*1.08;return{kind:"fir",x:-46+n*(10.3+1.52*(t%3)+.63*Rd(t)),z:-51.56+t*3.14+.76*n*Av(t+1),h:i,w:.061*i,d:.061*i}}));ve=(n,e)=>bs(n,e)+.058+kd(n,e),Ld=n=>n.ski&&Math.abs(n.x+46)<10.7&&n.z>-51.8&&n.z<-10.25});function _t(n,e,t,i,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;Zs.copy(e),Zs[i]=0,Zs.normalize();let l=.5*o/(o+a),f=1-Zs.angleTo(n)/c;return Math.sign(Zs[t])===1?f*l:a/(o+a)+l+l*(1-f)}var Zs,Rt,$s=Z(()=>{Re();Zs=new D;Rt=class n extends Jt{constructor(e=1,t=1,i=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new D,l=new D,f=new D(e,t,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,h=this.attributes.uv.array,p=u.length/6,m=new D,g=.5/o;for(let _=0,y=0;_<u.length;_+=3,y+=2)switch(c.fromArray(u,_),l.copy(c),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),u[_+0]=f.x*Math.sign(c.x)+l.x*r,u[_+1]=f.y*Math.sign(c.y)+l.y*r,u[_+2]=f.z*Math.sign(c.z)+l.z*r,d[_+0]=l.x,d[_+1]=l.y,d[_+2]=l.z,Math.floor(_/p)){case 0:m.set(1,0,0),h[y+0]=_t(m,l,"z","y",r,i),h[y+1]=1-_t(m,l,"y","z",r,t);break;case 1:m.set(-1,0,0),h[y+0]=1-_t(m,l,"z","y",r,i),h[y+1]=1-_t(m,l,"y","z",r,t);break;case 2:m.set(0,1,0),h[y+0]=1-_t(m,l,"x","z",r,e),h[y+1]=_t(m,l,"z","x",r,i);break;case 3:m.set(0,-1,0),h[y+0]=1-_t(m,l,"x","z",r,e),h[y+1]=1-_t(m,l,"z","x",r,i);break;case 4:m.set(0,0,1),h[y+0]=1-_t(m,l,"x","y",r,e),h[y+1]=1-_t(m,l,"y","x",r,t);break;case 5:m.set(0,0,-1),h[y+0]=_t(m,l,"x","y",r,e),h[y+1]=1-_t(m,l,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}}});function ft(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}var ct,Ge,Ho,d5,pe=Z(()=>{Re();pt();$s();ct=Math.PI,Ge=ct*2;Ho={cube:new Jt,pillow:new Rt(1,1,1,1,.15),sphere:new De(1,20,14),berry:new De(1,9,6),puff:new Bi(1,1),pole:new Kt(1,1,1,16),cone:new vn(1,1,12),ring:new Lt(1,.12,7,24),disk:new Vi().rotateX(-ct/2)},d5={pillow:new Rt(1,1,1,3,.129),sphere:new De(1,34,22),berry:new De(1,19,13),puff:new Bi(1,3),pole:new Kt(1,1,1,40),cone:new vn(1,1,40),ring:new Lt(1,.12,14,56)}});var g5,x5,y5,_5,Ec=Z(()=>{pe();({abs:g5,cos:x5,sin:y5,sqrt:_5}=Math)});var E5,A5,C5,R5,zd=Z(()=>{pe();pt();Ec();({sin:E5,cos:A5,abs:C5,sqrt:R5}=Math)});var Ac=Z(()=>{pe();Se();pt();zd();Ec()});var Fd=Z(()=>{pe()});function Cc(n,e,t=14,i=2){let s=[],r=[],o=[],a=e?[[.02,-.34],[.77,-.32],[.96,-.24],[1,-.08],[.98,.12],[.87,.32],[.59,.46],[0,.52],[-.59,.46],[-.87,.32],[-.98,.12],[-1,-.08],[-.96,-.24],[-.77,-.32],[-.02,-.34]]:[[0,-.3],[.9,-.32],[.98,-.29],[1,-.03],[.991,.19],[.956,.4],[.92,.48],[.57,.52],[.23,.56],[0,.55],[-.23,.52],[-.57,.55],[-.92,.49],[-.956,.42],[-.991,.19],[-1,-.03],[-.98,-.28],[-.9,-.32],[0,-.3]],c=new Ee(a.map(([u,d])=>new D(u,d,0))).getPoints((a.length-1)*i).map(u=>[u.x,u.y]),l=c.length;for(let u=0;u<=n;u++){let d=-Math.cos(Math.PI*u/n),h=Math.min(1,(1-Math.abs(d))*(e?9:t)),p=.87+.12*Math.sin(d*6+.2)+.04*Math.cos(18*d),m=Math.sqrt(1-(1-h)**2);for(let g=0;g<l;g++){let[_,y]=c[g],x=.115*Math.cos(11*d+_)+.069*Math.sin(23*d+2*_)+.069*Math.sin(d*5+_*2);if(s.push(d*.5,(y*p+x)*m,(.5+.011*Math.sin(18*d+_))*_*m),r.push(u/n,g/(l-1)),u&&g){let w=u*l+g;o.push(w-l-1,w-1,w,w-l-1,w,w-l)}}}let f=new _e;return f.setAttribute("position",new te(s,3)),f.setAttribute("uv",new te(r,2)),f.setIndex(o),f.computeVertexNormals(),f.type="DriftGeometry",f}function Pv(){let n=new Fi;n.moveTo(-.5,-.5),n.lineTo(.5,-.5),n.lineTo(.5,.14),n.bezierCurveTo(.5,.36,.29,.5,0,.5),n.bezierCurveTo(-.29,.5,-.5,.36,-.5,.14),n.closePath();let e=new qs(n,8),t=e.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)+.5,t.getY(i)+.5);return e}var Od,Iv,q5,Y5,Rc=Z(()=>{Re();pe();pt();Fd();Od=Cc(38,!0),Iv=Cc(48,!1),q5=Cc(78,!1,7);Y5=Pv()});var eC,tC,Xo,Bd,Ic=Z(()=>{pe();Ac();Rc();pt();({sin:eC,cos:tC}=Math),Xo=[[19.11,119.615,10.26],[28.17,118.81,7.91],[32.74,116.96,6.99],[36.4,118.42,4.89],[41.65,115.39,7.21],[47.27,113.46,5.88],[52.78,111.8,7.6],[56.61,109.13,6.64],[-53.85,-9.7,6.4],[-54.74,-6.44,4.7],[-57.88,-8.17,5.82],[-39.46,-7.64,5.97],[-36.72,-8.25,8.71],[-35.73,-10.85,5.77],[-55.36,7.71,6.3],[-56.52,11.67,4.46],[-40.11,8.53,7.08],[-38.34,10.8,5.16],[-43.47,13.3,4.7],[-49.99,12.48,5.73]].map(([n,e,t])=>({x:n,z:e,h:t,w:t*.059,d:t*.059,kind:"fir"})),Bd=Array.from({length:33},(n,e)=>({x:26.96+(e+.5)*1.37/3,z:120.912-(e+.5)*.301/3,w:.484,d:.194,kind:"snow-rail"}))});var Lc,Qs,qo,Pc,kc,Gd,Vd,kv,Lv,Hd,Wd,Dc,Yo,Uc=Z(()=>{Se();Lc=bi.find(n=>n.x===-65.5&&n.z>80),{x:Qs,z:qo,w:Pc,d:kc}=Lc,Gd=.92,Vd=Pc/2-Gd,kv=qo+kc/2-.12,Lv=[[Qs,qo-kc/2+.12,Pc,.24],...[-1,1].flatMap(n=>[[Qs+n*(Pc/2-.12),qo,.24,kc],[Qs+n*(Gd+Vd/2),kv,Vd,.24]])].map(([n,e,t,i])=>({x:n,z:e,w:t,d:i,kind:"wall"})),Hd=new Set(["unit","model","figure","door"]),Wd=Pl.filter(n=>!Hd.has(n.kind)),Dc=Mi.filter(n=>!Hd.has(n.kind)&&!(n.x===Qs&&n.z===qo)).concat(Lv);for(let n of[-3.75,3.75])for(let e of[118.7,126.6])Dc.push({kind:"pillar",x:n,z:e,w:.38,d:.38});Yo=[...Wh.slice(0,5).map(([n,e,t,i],s)=>({name:n,x:e,z:t,yaw:[0,0,-1.07,Math.PI+.235,.23][s]??i,tilt:[.035,-.23,.065,.025,-.68][s]})),{name:"\u82B1\u56ED\u5C0F\u5DF7",x:-50,z:76,yaw:Math.PI,tilt:0},{name:"\u5C0F\u5C4B\u95E8\u53E3",x:Qs,z:88.9,yaw:0,tilt:.018},{name:"\u5357\u7AD9\u53F0",x:0,z:128.3,yaw:-2.1,tilt:-.06},{name:"\u5165\u53E3\u8857",x:0,z:94,yaw:0,tilt:.015}]});var Dv,er,Xd=Z(()=>{pt();$s();pe();Dv=new Rt(1,1,1,5,.144),er=Dv.attributes.position;for(let n=0;n<er.count;n++){let e=er.getX(n),t=er.getY(n),i=er.getZ(n),s=.012*Math.cos(11*i+5*t)+.01*Math.sin(10*e-14*i);er.setXYZ(n,e*(1+s),t*(1+.036*Math.cos(8*e-2*i)),i*(1+.012*Math.cos(9*e+14*t)))}});function Uv(n=28){let e=[],t=[],i=[],s=ft(1027),r=(a,c,l,f)=>{e.push(a,c,l),t.push(f*.86,f,f*.91)};for(let a=0;a<n;a++){let c=a%2?1:-1,l=a*.827,f=a/n-.49,u=Ut(l)*.04,d=Zo(l)*.023,h=.16+s()*.24,p=.26+s()*.28,m=e.length/3,g=c*(.27+.171*s())*(1-.6*f),_=s()*.38-.12,y=(.037+.026*s())*Math.sqrt(28/n);r(f,u-y,d,.39),r(f,u+y,d,.53),r(f+.074,u+.32*g,d+.12*p,1.04),r(f+h,u+g,d+_,.9+.62*s()),i.push(m,m+2,m+3,m+3,m+2,m+1,m,m+3,m+1)}let o=new _e;return o.setIndex(i),o.setAttribute("position",new te(e,3)),o.setAttribute("color",new te(t,3)),o.computeVertexNormals(),o}function Nv(n=!1){let e=[],t=[],i=[],s=[];for(let o of[-1,1])for(let a of[!0,!1]){let c=e.length/3,l=n?a?9:6:a?28:17,f=n?[-1,-.87,-.76,0,.76,.87,1]:[-1,-.897,-.834,-.61,-.25,0,.25,.61,.834,.897,1];for(let u=0;u<=l;u++){let d=u/l,h=d*Math.PI;for(let p=0;p<f.length;p++){let m=f[p],g,_,y;if(a){let M=.122+.297*Ut(h);g=Ut(h)**.73*(.959+.034*m),_=.248*g+m*M+.074*Ut(Ge*d),y=.226*Ut(Ge*d)+.044*(1-m*m)-.051*Zo(h*2)}else{let M=d-.132*d**9*(1-Math.abs(m));g=.086+.572*M-.143*Ut(4.1*M)+(.148+.066*M)*m,_=-M*1.219-.19*m*M,y=-.059+.105*Ut(6.9*d)+.076*Ut(4*m+6*M)}let x=Math.abs(m)>.81&&Math.abs(m)<.92;e.push(g*o,_,y);let w=(.78+.22*Zo(m*4+h))*(a?.9+.151*Ut(Ge*d):.79);if(t.push(w,(x?.52:.018)*w,(x?.087:.041)*w),s.push(d,m),!p||!u)continue;let T=c+u*f.length+p,b=T-f.length;i.push(b-1,T-1,b,b,T-1,T)}}}let r=new _e;return r.setIndex(i),r.setAttribute("position",new te(e,3)),r.setAttribute("color",new te(t,3)),r.setAttribute("uv",new te(s,2)),r.computeVertexNormals(),r}function Fv(){let n=[],e=[];for(let i=0;i<10;i++){let s=r=>{let o=r*Ge/10,a=r%2?.434:1;return[a*Ut(o),a*Zo(o),0]};for(let r of[1,-1]){n.push(...s(i),...s(i+1),0,0,.282*r);for(let o of[.935,.95,1.27]){let a=o*(i%2?.71:1.14);e.push(a,a,a)}}}let t=new _e;return t.setAttribute("position",new te(n,3)),t.setAttribute("color",new te(e,3)),t.computeVertexNormals(),t}var Ut,Zo,zv,fC,Ov,qd=Z(()=>{Re();pe();({sin:Ut,cos:Zo}=Math);zv=Uv();fC=Nv();Ov=Fv()});function Wv(){let n=[new D(0,-.47,0),new D(0,.074,0),new D(0,.257,0)];for(let r=1;r<=12;r++)n.push(new D(.135*(Vv(ct*r/12)-1),.257+.146*Bv(ct*r/12),0));n.push(new D(-.27,.186,0));let e=new Zn(new Ee(n),86,.042,14),t=new ce,i=e.attributes.uv,s=[];for(let r=0;r<i.count;r++)t.set((i.getX(r)*9+i.getY(r))%1<.462?Gv:Hv),s.push(t.r,t.g,t.b);return e.setAttribute("color",new te(s,3)),e}var Bv,Vv,Gv,Hv,pC,Xv,Yd=Z(()=>{Re();pe();pt();({sin:Bv,cos:Vv}=Math),Gv=12723505,Hv=16772558,pC=new Lt(1,.124,7,30);Xv=Wv()});var wC,SC,jd=Z(()=>{pe();qd();Yd();({sin:wC,cos:SC}=Math)});var tr,nr,zc,Zd,Nc=Z(()=>{Xd();jd();Uc();pe();({x:tr,z:nr}=Lc),zc={name:"\u59DC\u997C\u5DE5\u574A",x:tr-.605,z:nr-.545,yaw:ct/2+.114,tilt:.253,friend:[tr+1.481,nr+.235]},Zd=[{x:tr+.47,z:nr,w:1.36,d:2.91,kind:"worktop"},{x:tr+3.44,z:nr-2.06,w:1.56,d:2.13,kind:"oven"},{x:tr+3.89,z:nr+1.1,w:.71,d:4.21,kind:"cupboard"}]});var $d=Z(()=>{Rc();pe()});var Jd,Kd,Qd=Z(()=>{pe();Tc();Ie();Nc();$d();Jd={name:"\u949F\u697C\u8BD5\u5149",x:-12.76,z:-37.4,yaw:Math.PI-.478,tilt:.008,friend:[-14.39,-36.64]},Kd={name:"\u5E7F\u573A\u706F\u4E32",x:-2.847,z:9.278,yaw:1.327,tilt:.139,friend:[1.271,10.08]}});var $o,QC,e6,qv,Yv,jv,Fc,ep=Z(()=>{pe();Ac();$o=Math.hypot(9,14),QC=Math.atan2(9,14),e6=$o/2,qv=2.32,Yv=[-1,1],jv=[[89,88,5.5],[91,90,7.9],[93,86,6.6],[96,82,9.3],[74,93,7.4],[71,98,9.3],[72,89,5.2],[73,80,6.1],[85,76,5.5]],Fc=jv.map(([n,e])=>({x:n,z:e,w:.52,d:.52,kind:"cedar"}));for(let n of Yv)for(let e=0;e<26;e++){let t=qv*n,i=$o*((e+.5)/26-.5);Fc.push({x:81.5+(14*t+9*i)/$o,z:86+(14*i-9*t)/$o,w:.54,d:.72,kind:"railings"})}});function Jo(n,e=!1){let{x:t,z:i}=(e?Kv:Oc)[n];return e?{x:t-.48,z:i-tp}:{x:t-tp,z:i+.48}}function np(n,e){let t=Sn(n);if(!Oc[e]||(t?n.x>Wi.x-.619||n.z<121||n.z>127:n.z<ir.z+.619||n.z>118||n.x<-4||n.x>11))return null;let i=Jo(e,t),s={x:n.x,z:n.z},r=t?n.x<Wi.x-1.3?[{x:Wi.x-1.3,z:i.z},i]:[i]:n.z>109.3?[{x:i.x,z:109.3},i]:[i];for(let o of r)if(Wn(s,o.x-s.x,o.z-s.z,!1,He))return null;return r}var ir,Zv,Wi,$v,He,Jv,Oc,Kv,Sn,Xi,tp,Qt=Z(()=>{Se();pt();Ts();Ie();Ic();Uc();Qd();Nc();ep();ir=Wd.find(n=>n.kind==="bells"),Zv={x:-7.08,z:102.25,w:.83,d:.83,kind:"snowman"},Wi={x:24.15,z:123.65,w:.6,d:3.6,kind:"platform-bells"},$v={x:23.15,z:118.165,w:7.6,d:4.93,kind:"platform-room"},He=Dc.concat(Zv,Wi,$v,Zd,Fc,Go,Xo,Bd,{x:0,z:8,w:.78,d:.78,kind:"square-snowman"},...[-1,1].map(n=>({x:n*1.677,z:8-.383*n,w:.51,d:.51,kind:"lightstand"})),{x:23.4,z:120.99,w:2.46,d:.68,kind:"platform-bench"},{x:21.6,z:121.01,w:1.05,d:.69,kind:"luggage"},Ll?oo:[]),Jv=["C","D","E","G"],Oc=Jv.map((n,e)=>({key:n,x:ir.x+(e-1.5)*.754,y:2.04,z:ir.z+.16})),Kv=Oc.map(({key:n,x:e,y:t,z:i})=>({key:n,x:Wi.x-(i-ir.z),y:t,z:Wi.z+e-ir.x})),Sn=n=>n.x>15&&n.x<33&&n.z>116,Xi=[{...Yo[0],name:"\u7AD9\u524D\u8857",friend:[1.37,112.67]},{name:"\u56DB\u53EA\u94C3",x:6.23,z:111.66,yaw:.138,tilt:.063,friend:[8.998,108.96]},{name:"\u9762\u5305\u623F",x:-4.22,z:100.12,yaw:-1.14,tilt:-.06,friend:[-6.24,98.68]},{name:"\u8F66\u7AD9\u95E8\u5ECA",x:1.45,z:110.5,yaw:Math.PI+.21,tilt:-.19,friend:[.14,114.25]},{name:"\u677E\u4E0B\u957F\u6905",x:-2.18,z:108.7,yaw:-.82,tilt:.03,friend:[-4.92,106.19]},{...Yo[1],name:"\u661F\u5149\u6811",friend:[1.34,19.63]},{...Yo[8],friend:[1.37,90.67]},{name:"\u84B8\u6C7D\u5217\u8F66",x:21.96,z:126.08,yaw:1.98,tilt:-.12,friend:[24.89,125.98]},{name:"\u7EA2\u9505\u96EA\u4EBA",x:-4.38,z:103.81,yaw:-1.153,tilt:.133,friend:[-6.19,102.12]},{name:"\u56F4\u5DFE\u4E0E\u624B\u5957",x:-.27,z:115.15,yaw:.09,tilt:.11,friend:[.072,113.83]},{name:"\u96EA\u677E\u7AD9\u53F0",x:20.35,z:124.35,yaw:Math.PI/2-.185,tilt:.039,friend:[23.39,125.74]},{name:"\u51B0\u6E56",x:60,z:-37,yaw:-.17,tilt:.064,friend:[61.46,-41.46]},{name:"\u5317\u5761\u677E\u6797",x:-6.518,z:-97.39,yaw:-.149,tilt:.042,friend:[-7.903,-100.97]},{name:"\u949F\u697C\u4E0B",x:-11.83,z:-23.6,yaw:-.083,tilt:-.317,friend:[-10.49,-29.08]},{name:"\u6797\u95F4\u6EAA\u6865",x:80,z:84,yaw:2.62,tilt:.074,friend:[82.97,87.25]},zc,Jd,Kd,Id,Pd,...Ll?[Yh]:[]],tp=.215});function Bc(n){let e=typeof n?.name=="string"?n.name.trim().normalize("NFC"):"";return!e||Array.from(e).length>10||/[\p{Cc}\p{Cf}<>]/u.test(e)||![0,1].includes(n.look)?null:{name:e,look:n.look}}function Qv(n){return n.length?n.length<3?n[0].seat:n.length<6?1-n[0].seat:-1:null}function ip(n){return[0,1,2,3,4,5].map(e=>{let t=n[e];return t&&{...t,delay:e?Math.max(360,Math.min(820,t.gapMs)):0}}).filter(Boolean)}function sp(n,e,t,i){let{notes:s}=n;if(s.length===6)return{error:"finished"};if(t.after!==s.length)return{error:"changed"};let r=Qv(s);if(r!==null&&r!==e)return{error:"turn"};let o=t.kind==="cat",a=o?[0,2,3,2,1,0][s.length]:t.bell;if(![0,1,2,3].includes(a)||typeof t.east!="boolean")return{error:"invalid"};let c=s.length?Math.max(0,i-n.lastMs):0,l={seq:s.length+1,seat:e,bell:a,east:t.east,cat:o,gapMs:c};return{notes:[...s,l],lastMs:i}}var me,vt=Z(()=>{me=n=>typeof n=="string"&&/^[a-f0-9]{32}$/.test(n)});var Vc,rp,op,Ko=Z(()=>{Vc={kind:"kiosk",x:62,z:-29.65,w:2.96,d:1.92},rp=n=>({place:11,x:n?61:59.4,z:-22.7,face:n?.14:.314}),op=n=>n.z>=Vc.z-.65&&Math.hypot(n.x-60.95,n.z+28.36)<=2.85});var p6,m6,g6,x6,sr=Z(()=>{Re();p6=new D(0,-1,0),m6=new Ze,{clamp:g6,smoothstep:x6}=de});function ap(n,e,t){let i=n-Math.floor(n);if(i<.5)return{reach:(.25-i)*e,lift:0};let s=2*i-1;return{reach:(.5*s*s*(3-2*s)-.25)*e,lift:t*Math.sin(Math.PI*s)**2}}var M6,w6,S6,ie,Tn=Z(()=>{Re();$s();sr();M6={ball:new De(1,20,14),dot:new De(1,11,7),box:new Rt(1,1,1,2,.136),edge:new Jt,pole:new Kt(1,1,1,16),loop:new Lt(1,.1,8,28)},w6=new D(0,1,0),S6=new Ct,ie=(n,e,t)=>de.smoothstep(t,n,e)});var P6,k6,L6,up=Z(()=>{pe();Ie();sr();Tn();({sin:P6,cos:k6,PI:L6}=Math)});function hp(n,e){let t=e?1:-1,i=e?.143:.166,s=e?.236:.327,r=t*1.535,o=e?.614:0,a=ie(e?.29:0,e?4.38:4.03,n),c=e?ie(4.58,5.74,n):0,l=e?ie(5.58,6.96,n):0,f=e?ie(6.47,7.33,n):0,u=ie(tn+(e?.39:.06),e?28.16:27.8,n),d=Ae(i,s,a*(1-u)),h=Ae(Ae(r,o,a)-o*l,r,u),p=d*.927,m=e?Ae(Ae(p,.866,c)-.138*f,p,ie(tn+.32,tn+1.14,n))+.102*or(tn+1.14,n)+.032*or(tn+1.61,n):p,g=(o-r)*ib(d/i)/(s-i);return{x:rr+h,z:Qo,y:m,radius:d,rotation:g,rise:c,lower:f}}function dp(n,e,t){let{size:i}=$e[e],s=e?1:-1,r=t.radius,o=r+.277,a={look:0},c=e?t.rise:ie(4.91,6.92,n),l=ie(30.6,31.94,n)+1-ie(9.14,9.69,n),f=n>28,u=ie(11.76,13.18,n)*(1-ie(28.24,30.59,n)),d=ie(9.26,10.36,n),h=ie(28.24,30.59,n),p=ie(11.76,13.18,n),m=1.535+o,g=f?m:Math.abs(t.x-rr)+o,_=f?g:Ae(g,.536,e?0:c),y=Ae(Ae(Ae(_,1.016,d),rb,p),m,h),x=ob*u,w=Math.max(ge(e?.29:0,.87,3.46,e?4.38:4.03,n)*(e?.68:1),e?ge(5.58,5.94,6.66,6.96,n):.22*ge(4.91,5.46,6.46,6.92,n),ge(9.26,9.57,10.04,10.36,n),ge(11.76,12.16,12.87,13.18,n),ge(28.24,28.81,30.09,30.59,n)),T=-s*(nb/2-.92*ge(9.48,10.32,11.68,12.33,n)+.76*ge(11.86,12.49,12.74,13.19,n)+1.41*ge(27.89,28.61,30.22,30.82,n));if(l>0){let E=f?0:c;a.crouch=(.772-2.29*(r-.151))*(1-E)*l,a.bow=(Ae(.734-2.76*(r-.151),.075,E)-.25*E*(1-E))*l,a.pitch=Ae(.056,-.182,E)*l;let R=.094,A=Ae(.053,-.086,E),C=o-sb((r+.037)**2-R**2-A**2),v=ge(7.32,7.65,8.96,9.44,n);a.hands=[-1,1].map(S=>{let I=.5+.5*Wc(10.5*n+S*1.51+s*1.32),k=e?t.y+A:Ae(t.y+A,.651,E);return[S*R/i,(k+v*(.023+.101*I))/i,(Ae(C,.294,e?0:E)-v*.049*(1-I))/i,l]})}let b=ge(10.08,10.53,11.45,11.98,n),M=e?.194:0;return b>0&&(a.jump=.167*or(10.41+M,n)+.108*or(11.01+M,n),a.talk=b,a.lean=s*.49*b,a.hands=[-1,1].map(E=>[E*(.368+.062*Hc(16*n)),1.036+a.jump,.156,b])),a.look=-s*(.59*b+.49*ge(26.44,26.78,27.36,27.84,n)),a.nod=ge(26.15,26.47,26.59,27.18,n),{x:rr+s*y,z:Qo+x,yaw:T,walk:w,distance:m-y-x*.522,action:a}}function lr(n,e,t){let i=ge(.02,.48,.65,1.18,n),s=ge(.98,1.45,1.48,en,n),r=ge(1.48,en,1.93,2.37,n),o=ge(0,.44,1.97,2.39,n),a=ie(.65,1.18,n),c=ie(en,1.96,n);t.crouch=i,t.bow=.978*i-.104*s+.231*r,t.lean=-e*(.314*s-.404*r),t.pitch=-.22*i-.162*r;let l=[.246+.157*s-.072*c,.094+.616*a+.217*s+.242*r-.34*c,.323-.025*a-.439*s+.052*r,o];return l[0]+=s*r*.254,t.hands=[-1,1].map(f=>f===e?[e*l[0],...l.slice(1)]:[f*(.218+.18*r),.321+.307*a,.304+.009*s-.371*r,o]),l}function ab(n,e,t){let i=ar[t],s=n-i.start,r=t%2,o=r?1:-1,a=$e[r].size,c=e[$e[r].role],l=e[$e[1-r].role],f=s-en-i.flight;i.hitSnowman&&(c.yaw-=.595*ge(0,.463,2.48,3.047,s)),s<2.4&&lr(s,o,c.action);let u=Math.min(.54,(ar[t+1]?.start??tn+1)-i.start-en-i.flight),d=ge(-.37,-.033,.137,u,f),h=ge(.023,.131,.17,u,f);if(l.action.pitch=-.364*ge(.011,.292,.461,i.flight,s-en),i.miss&&(l.action.crouch=.82*d,l.action.bow=.683*d,l.action.lean=o*.911*d),d||h){let A=l.action;A.talk=h,A.jump=i.miss?0:(i.hitSnowman?.141:.071)*or(.011,f,u-.011),A.hands=[-1,1].map(C=>[.31*C,.92-.461*(A.crouch||0),.237,Math.max(d,h)])}if(s<.396||f>.806)return null;let p=lr(Math.min(s,en),o,{}),m=ie(.396,.639,s),g=o*p[0]*a,_=(p[2]+.142)*a-.061*(1-m),{yaw:y}=c,x=c.x+Wc(y)*g+Hc(y)*_,w=Ae(.008,(p[1]+.016)*a,m),T=c.z-Hc(y)*g+Wc(y)*_,b=Math.max(0,Math.min(1,(s-en)/i.flight)),M=i.hitSnowman?rr+.099:l.x+o*(i.miss?-.419:.13),E=i.hitSnowman?.706:i.miss?.055:.64,R=i.hitSnowman?Qo+.209:l.z+(i.miss?.402:.088);return{index:t,x:Ae(x,M,b),y:Ae(w,E,b)+4.905*i.flight**2*b*(1-b),z:Ae(T,R,b),radius:.081*m,u:b,after:f,reaction:u,dx:M-x,dy:E-w+4.905*i.flight**2*(1-2*b),dz:R-T}}function nn(n){let e=n-32*Math.floor(n/32),t=e<4.58?"roll":e<7.33?"lift":e<10.08?"dress":e<13.37?"cheer":e<tn?"fight":e<28.24?"tumble":"reset",i=hp(e,0),s=hp(e,1),r={child:dp(e,0,i),pippin:dp(e,1,s)},o=ar.findLastIndex(c=>e>=c.start),a=o>=0&&e<tn+.83?ab(e,r,o):null;return{t:e,stage:t,points:r,body:i,head:s,shot:a,cx:rr,cz:Qo,fall:e-tn}}var $e,pp,nb,Hc,Wc,ib,sb,rr,Qo,rb,ob,Ae,ge,or,ar,en,tn,ea=Z(()=>{Tn();up();$e=[{role:"child",name:"\u5C0F\u67DA",size:.791,radius:.314,line:"\u6211\u6EDA\u4E86\u6700\u5927\u7684\u96EA\u7403\uFF01\u51AC\u8C46\uFF0C\u4F60\u6765\u6234\u5E3D\u5B50\uFF01"},{role:"pippin",name:"\u51AC\u8C46",size:.819,radius:.318,line:"\u5C0F\u67DA\uFF0C\u5FEB\u8EB2\u5230\u96EA\u4EBA\u540E\u9762\u53BB\uFF01"}],pp={x:-3.24,z:19.47,yaw:-.515,tilt:.101,friend:[-2.06,18.83]},{PI:nb,sin:Hc,cos:Wc,log:ib,sqrt:sb}=Math,rr=-5.7,Qo=15.6,rb=1.84,ob=.986,Ae=(n,e,t)=>n+(e-n)*t,ge=(n,e,t,i,s)=>ie(n,e,s)*(1-ie(t,i,s)),or=(n,e,t=.472)=>{let i=Math.min(1,Math.max(0,(e-n)/t));return i*(1-i)*4},ar=[{start:13.37,flight:.818},{start:16.26,flight:.887,miss:!0},{start:19.17,flight:.768},{start:22.34,flight:.671,hitSnowman:!0}],en=1.68,tn=ar.at(-1).start+en+ar.at(-1).flight});function cb(n,e){return n<.42?.5*n*n/.42:n>e-.42?e-.42-.5*(e-n)**2/.42:n-.42/2}function sn(n,e){let[t,i]=n.start;if(n.circle){let g=e/n.duration*2*cr;return{x:t+gp(g)*n.circle,z:i+xp(g)*n.circle,yaw:cr*.5+g,distance:n.speed*e,walk:1}}if(!n.end)return{x:t,z:i,yaw:n.yaw,distance:0,walk:0};let s=n.duration*.5,r=Math.floor(e/s),o=r%2!==0,a=e-r*s,[c,l]=[n.end[0]-t,n.end[1]-i],f=a-n.wait,u=cb(Math.max(0,f),n.walk)*n.speed,d=o?1-u/n.length:u/n.length,h=yp(c,l)+(o?cr:0),p=n.face[o?1:0],m=p+Me(p,h-cr)*(1-mp(a/.723))+Me(p,h)*mp((f+.698)/.698);return{x:t+c*d,z:i+l*d,yaw:m,distance:r*n.length+u,walk:Math.max(0,Math.min(1,f/.42,(n.walk-f)/.42))}}var cr,gp,xp,yp,lb,mp,Me,We,rn=Z(()=>{Se();Qt();({PI:cr,sin:gp,cos:xp,atan2:yp,hypot:lb}=Math),mp=n=>n<0?0:n>1?1:n*n*(3-2*n),Me=(n,e)=>yp(gp(e-n),xp(e-n)),We=[{role:"station",name:"\u677E\u6728\u7AD9\u957F",start:[25.58,122.293],yaw:-1.058,size:1.024,line:"\u56F4\u5DFE\u6536\u597D\u5566\uFF0C\u542C\u542C\u54EA\u4E00\u53EA\u94C3\u6700\u6E05\u8106\uFF1F"},{role:"corgi",name:"\u5C0F\u6817",dog:!0,start:[25.133,123.608],end:[27.844,124.838],speed:.787,wait:3.78,face:[-1.31,-1.768],size:1.02,line:"\u6C6A\uFF01\u5C0F\u6817\u628A\u8111\u888B\u6B6A\u5230\u4F60\u624B\u8FB9\u3002"},{role:"baker",name:"\u699B\u679C\u5E08\u5085",start:[-6.264,100.28],yaw:1.076,size:.973,line:"\u521A\u51FA\u7089\u7684\u59DC\u997C\uFF0C\u8FD8\u80FD\u95FB\u5230\u8089\u6842\u9999\u3002"},{role:"post",name:"\u90AE\u5DEE\u51AC\u9752",start:[-3.54,112.14],end:[-2.47,96.72],speed:.791,wait:2.74,face:[.51,1.91],size:.969,line:"\u6211\u7684\u90AE\u5305\u91CC\u6709\u4E00\u5C01\u7ED9\u8FDC\u65B9\u7684\u4FE1\u3002"},{role:"lantern",name:"\u5DE1\u706F\u4EBA\u963F\u6F88",start:[2.53,97.28],end:[1.76,76.13],speed:.849,wait:3.264,face:[-.69,-1.32],size:1.014,line:"\u7A7F\u8FC7\u677E\u679D\u62F1\u95E8\uFF0C\u5C31\u80FD\u770B\u89C1\u661F\u5149\u6811\u3002"},{role:"child",name:"\u5C0F\u67DA",start:[-4.29,15.61],end:[-3.54,20.07],speed:.704,wait:2.254,face:[.93,1.96],size:.791,line:"\u4F60\u4E5F\u770B\u89C1\u90A3\u53EA\u8DD1\u5F97\u98DE\u5FEB\u7684\u5C0F\u72D7\u4E86\u5417\uFF1F"},{role:"spaniel",name:"\u53EF\u53EF",dog:!0,start:[-2.37,19.42],end:[2.95,16.71],speed:.936,wait:2.43,face:[.557,-.328],size:1.062,line:"\u53EF\u53EF\u7684\u5C3E\u5DF4\u6447\u5F97\u50CF\u4E00\u628A\u5C0F\u626B\u5E1A\u3002"},{role:"gift",name:"\u793C\u7269\u94FA\u7684\u8393\u8393",start:[3.57,13.36],end:[4.614,18.84],speed:.712,wait:4.32,face:[-.64,-1.392],size:.94,line:"\u8FD9\u6839\u4E1D\u5E26\u8981\u7559\u957F\u4E00\u70B9\uFF0C\u624D\u597D\u6253\u8774\u8776\u7ED3\u3002"},{role:"skate",name:"\u51B0\u821E\u8005\u9732\u9732",start:[58.68,-45.95],circle:5.24,speed:2.054,size:.948,line:"\u819D\u76D6\u5F2F\u4E00\u70B9\uFF0C\u987A\u7740\u51B0\u9762\u6162\u6162\u6ED1\u3002"},{role:"keeper",name:"\u5B88\u6797\u4EBA\u8001\u67CF",start:[-5.44,-101.56],yaw:-.421,size:1.024,line:"\u5618\uFF0C\u522B\u60CA\u52A8\u677E\u6811\u4E0B\u7684\u5C0F\u5BB6\u4F19\u3002"},{role:"bridge",name:"\u770B\u6865\u4EBA\u6817\u5B50",start:[82.798,85.61],yaw:-2.32,size:.958,line:"\u6865\u4E0B\u7684\u6C34\u8FD8\u5728\u6D41\u5462\uFF0C\u542C\u89C1\u4E86\u4E48\uFF1F"}];for(let n of We)n.radius=n.dog?.29:.34,n.circle?n.duration=2*cr*n.circle/n.speed:n.end?(n.length=lb(n.end[0]-n.start[0],n.end[1]-n.start[1]),n.walk=n.length/n.speed+.42,n.duration=2*(n.walk+n.wait)):n.duration=1});var _p=Z(()=>{pe()});var X6,q6,Y6,j6,Z6,vp=Z(()=>{Re();pe();({sin:X6,cos:q6,abs:Y6,exp:j6}=Math),Z6=new De(1,32,22)});var tR,nR,bp=Z(()=>{Re();$s();pe();vp();tR=new Rt(1,1,1,2,.27),nR=new De(1,16,11)});var aR,lR,cR,Xc=Z(()=>{Tn();bp();({sin:aR,cos:lR,PI:cR}=Math)});var pR,mR,gR,Ep=Z(()=>{sr();Xc();({sin:pR,cos:mR,PI:gR}=Math)});function Ap(n,e,t,i){let s=n==="husky"?.314:n==="spaniel"?.304:.265,r=s+(.251-s)*e+t*(.007*Yc(i*25)-.029),o=.009-.067*e,a=-.075+.555*e+.05*t*qc(i*13);return{hips:r,chest:o,pitch:a,y:r+o+.103-.072*Yc(a)-.268*qc(a),z:.217-.072*qc(a)+.268*Yc(a)}}var qc,Yc,ER,jc,Cp,Zc=Z(()=>{sr();_p();Tn();pt();Ep();({sin:qc,cos:Yc,PI:ER}=Math),jc=.48;Cp=(n,e,t,i)=>ap(n+(e===1?.5:0)+(t?0:.549),i,.048)});function Lp(n){let e=new Ee([[.56,17.96],ei.start,...n,[.03,17.94]].map(([r,o])=>new D(r,0,o)),!0),t=48,i=e.getLengths(e.arcLengthDivisions=t*e.points.length),s=i.at(-1);return{path:e,length:s,husky:i[t],spaniel:i.at(-1-t)}}function wb(n,e,t,i,s){let r=[],o=s/(i*jc);for(let a of[-1,1])for(let c of[!0,!1]){let{reach:l}=Cp(o,a,c,jc),f=(e+1+l*i*t/n.length)%1;n.path.getPointAt(f,$c),n.path.getTangentAt(f,fr);let u=.083*a,d=c?.161:-.151,h=t*($c.x-ur.x)/i+fr.z*u+fr.x*d,p=t*($c.z-ur.z)/i+fr.z*d-fr.x*u;r.push({x:h*Qn.z-p*Qn.x-u,z:h*Qn.x+p*Qn.z-d})}return r}function zt(n,e,t){let i=(e+t)/2;return ta(n,e,i)-ta(n,i,t)}function Pp(n,e,t=1){let i=e===1,s=i?"husky":"spaniel",r=n>=11.5,o=r?bb:Ip,a=r?-1:1,c=e===a,l=(r?13:3)+(c?0:.36),f=n-l,u=de.clamp(f,0,En),d=En-u,h=u<on?.5*u*u/on:d<on?En-on-.5*d*d/on:u-on*.5,p=o.length*h/(En-on),m=(1+(o[s]+a*p)/o.length)%1;o.path.getPointAt(m,ur),o.path.getTangentAt(m,Qn);let g=Math.min(1,u/on,d/on),_=Rp(a*Qn.x,a*Qn.z),y=e*ei.yaw,x=ta(f,-.65,0)-ta(f,En,En+.65),w=Rp(_b(_-y),vb(_-y)),T=c?zt(f,-.66,.01)+zt(f,En-.01,En+.66):0,b=u-(c?2.77:2.65),M=Math.max(0,1-(b/.218)**2),E=i?zt(n,1.02,2.21)+zt(n,10.58,12.03):zt(n,.13,1.54)+zt(n,11.18,12.25),R=e*(zt(n,i?.26:1.36,i?1.41:2.65)+zt(n,20.49+(i?.4:0),22.37)),A=zt(n,21.32,23.75),C=(r?Ip.length:0)+p,v={bow:t*E,tilt:t*R,nuzzle:t*A,spin:t*T,jump:t*M,pitch:t*M*b*1.5,glance:a*t*g*(.13-(c?.56*zt(u,3.63,4.66):0)),bank:a*t*g};return t*g>0&&(v.pads=wb(o,m,a,i?ei.size:Mb.size,C)),{x:ur.x,z:ur.z,yaw:y+x*w,walk:t*g,action:v,distance:C}}function ti(n,e=0){let t=n-24*Math.floor(n/24),i=t<3?"bow":t<10?"chase":t<13?"turn":t<20?"reverse":"nuzzle",s=1-de.clamp(e,0,1);return{t,stage:i,pace:s,points:{spaniel:Pp(t,-1,s),husky:Pp(t,1,s)}}}var _b,vb,Rp,ta,ei,kp,Ip,bb,En,on,ur,Qn,$c,fr,Mb,hr=Z(()=>{Re();pe();Ie();rn();Zc();({sin:_b,cos:vb,atan2:Rp}=Math),ta=de.smoothstep,ei={role:"husky",name:"\u5C0F\u971C",dog:!0,start:[1.09,17.94],yaw:-1.32,size:1.04,radius:.29,line:"\u5C0F\u971C\u6296\u4E86\u6296\u8033\u6735\uFF0C\u9F3B\u5C16\u8FD8\u6CBE\u7740\u96EA\u3002"},kp={x:0,z:21.45,yaw:.12,tilt:.212,friend:[1.14,21.45]};Ip=Lp([[2.45,17.47],[2.97,16.53],[2.25,15.49],[.57,15.04],[-1.19,15.43],[-1.98,16.7],[-1.17,17.68]]),bb=Lp([[2.14,17.76],[2.91,16.62],[2.16,15.62],[.53,15.81],[-1.48,15.09],[-2.08,16.13],[-1.48,17.5]]),En=6.64,on=.48,ur=new D,Qn=new D,$c=new D,fr=new D,Mb=We.find(n=>n.role==="spaniel")});var Dp=Z(()=>{pt();Ie();Se()});var Jc,Kc,Up=Z(()=>{Jc={name:"\u7AD9\u524D\u8857\u7684\u62DB\u547C",x:-1.24,z:102.68,yaw:-.011,tilt:.083,friend:[.44,102.82]},Kc={name:"\u59DC\u997C\u51FA\u7089",x:-3.13,z:98.45,yaw:-2.39,tilt:.08,friend:[-4.76,97.54]}});function oa(n,e,t){let i=je((t-n)/(e-n),0,1);return i*i*(3-2*i)}function Op(n){let e=0,t=n.map((s,r)=>{let o=n[r+1]||n[0],a=new Yn(new Q(s.x,s.z),new Q(...s.bend),new Q(o.x,o.z)),c=e,l=a.getLength();return e+=l,{curve:a,offset:c,meters:l,span:o.in+(o===n[0]?qi:0)-s.out,start:ra(s.bend[0]-s.x,s.bend[1]-s.z),end:ra(o.x-s.bend[0],o.z-s.bend[1])}}),i=new Q;return s=>{let r=Math.floor((s-n[0].in)/qi),o=s-r*qi,a=n.length-1;for(;a>0&&o<n[a].in;)a--;let{curve:c,meters:l,offset:f,span:u,start:d}=t[a],h=n[a],p=(r+1)*e+f;if(o<h.out){let T=t[(a+t.length-1)%t.length].end,b=ef(T,h.yaw,oa(h.in,h.in+.84,o)),M=ef(b,d,oa(h.out-1.18,h.out,o));return{x:h.x,z:h.z,walk:0,distance:p,yaw:M}}let m=o-h.out,g=.48,_=m<g?m*m/(2*g):m>u-g?u-g-(u-m)**2/(2*g):m-g/2,y=je(_/(u-g),0,1),{x,y:w}=c.getPointAt(y,i);return c.getTangentAt(y,i),{x,z:w,yaw:ra(i.x,i.y),walk:je(Math.min(m,u-m)/g,0,1),distance:p+y*l}}}function sa(n,e,t,i){let s=ra(e.x-n.x,e.z-n.z),r=n.action;r.look+=i*(je(Me(n.yaw,s),-.74,.74)+.038*Fp(3.14*t)-r.look)}function aa(n){let e=Math.floor(n/qi),t=n-e*qi,i=ia[(e%ia.length+ia.length)%ia.length],s=It(t,15.82,18.88,29.51,31.7),r={x:Qc.start[0],z:Qc.start[1],walk:0,distance:0,yaw:ef(Qc.yaw,.935,s)},o=Ab(n),a=Cb(n),c={post:o,lantern:a,baker:r};for(let[h,p]of[o,a,r].entries())p.action={street:!0,wave:0,nod:0,talk:0,lean:0,look:.114*Fp(t*Math.PI/3+h*2)};let l=It(t,1.5,3.76,13.71,14.89),f=It(t,16.2,18.52,29.12,30.33);sa(o,a,t,l),sa(a,o,t,l),sa(o,r,t,f),sa(r,o,t,s),o.action.wave=It(t,3.23,3.97,5.2,5.77)+It(t,12.65,13.03,13.37,13.92)+.65*It(t,18.44,18.97,19.45,20.05),a.action.wave=It(t,4.39,4.98,6.02,6.56)+.81*It(t,12.88,13.33,13.7,14.25),r.action.wave=.68*It(t,18.2,18.84,19.36,20.18),o.action.nod=.82*na(t,28.23),r.action.nod=.63*na(t,29.13);let u=[];for(let h=0;h<Np.length;h++){let[p,m,g,_]=Np[h];if(t<p||t>=m)continue;let y=It(t,p,p+.24,m-.29,m),x=c[g].action,w=c[_].action;x.talk=y,x.lean=.47*y*zp(h*Math.PI),w.nod=.7*na(t,m-1.04)+.36*na(t,p+.86),w.lean=-.27*y*zp(h*Math.PI),u.push({speaker:g,listener:_,text:i[h],opacity:y});break}let d=t>=2&&t<6.96?"greeting":t>=6.96&&t<14?"chat":t>=17.6&&t<29.47?"bakery":"walk";return{points:c,stage:d,lines:u}}var qi,ra,zp,Fp,ef,It,na,Qc,Tb,Eb,Ab,Cb,ia,Np,la=Z(()=>{Re();rn();Se();Dp();Up();qi=42,{atan2:ra,cos:zp,sin:Fp}=Math,ef=(n,e,t)=>n+Me(n,e)*t;It=(n,e,t,i,s)=>oa(e,t,n)*(1-oa(i,s,n)),na=(n,e)=>It(n,e,e+.24,e+.28,e+.63),Qc=We.find(n=>n.role==="baker"),Tb=[{x:-2.05,z:99.13,in:3.72,out:14.55,yaw:1.31,bend:[-3.09,100.46]},{x:-4.77,z:101.66,in:18.95,out:29.58,yaw:-2.08,bend:[-2.79,103.56]},{x:-3.26,z:106.83,in:35.52,out:37.93,yaw:-1.42,bend:[-3.18,103.62]}],Eb=[{x:-.51,z:99.22,in:4.1,out:14.23,yaw:-1.44,bend:[3.19,94.38]},{x:2.57,z:86.43,in:28.76,out:31.38,yaw:1.48,bend:[3.56,94.51]}];Ab=Op(Tb),Cb=Op(Eb),ia=[["\u963F\u6F88\uFF0C\u95FB\u89C1\u4E86\u5417\uFF1F","\u8089\u6842\uFF01\u59DC\u997C\u51FA\u7089\u5566\u3002","\u6211\u53BB\u7ED9\u4F60\u7559\u4E00\u5757\uFF01","\u51AC\u9752\uFF0C\u8981\u54EA\u4E00\u5757\uFF1F","\u963F\u6F88\u559C\u6B22\u661F\u661F\u7684\u3002","\u90A3\u5C31\u7ED9\u4F60\u4FE9\u7559\u4E24\u9897\uFF01"],["\u963F\u6F88\uFF0C\u624B\u51B7\u4E0D\u51B7\uFF1F","\u624B\u8FD8\u597D\uFF0C\u9F3B\u5B50\u51BB\u7EA2\u5566\u3002","\u8DDF\u4F60\u7684\u56F4\u5DFE\u4E00\u6837\u7EA2\uFF01","\u51AC\u9752\uFF0C\u9F3B\u5C16\u90FD\u7EA2\u5566\uFF01","\u963F\u6F88\u7684\u6BD4\u6211\u8FD8\u7EA2\u5462\u3002","\u5FEB\u53EB\u4ED6\u6765\u70E4\u70E4\u706B\uFF01"],["\u963F\u6F88\uFF0C\u770B\u90A3\u53EA\u5C0F\u9E1F\uFF01","\u5B83\u4E00\u8DEF\u8DDF\u7740\u6211\u5462\u3002","\u4E5F\u8BB8\u997F\u5566\uFF0C\u7B49\u6211\uFF01","\u51AC\u9752\uFF0C\u6765\u627E\u9762\u5305\u5C51\uFF1F","\u55EF\uFF0C\u7EA2\u80F8\u9E1F\u53C8\u6765\u5566\u3002","\u7A97\u53F0\u4E0A\u7ED9\u5B83\u7559\u7740\u5462\uFF01"]],Np=[[4.06,6.82,"post","lantern"],[7.01,9.97,"lantern","post"],[10.18,13.12,"post","lantern"],[19.16,22.04,"baker","post"],[22.24,25.19,"post","baker"],[25.4,28.24,"baker","post"]]});function Bp(n,e,t){if(t&&e===21)return n?{place:e,x:.29,z:20.64,face:-.88}:{place:e,x:-11.8,z:19.41,face:1.02};if(t&&e===22)return n?{place:e,x:3.51,z:24.81,face:-.33}:{place:e,x:-2.37,z:25.09,face:.3};let i=Yi[e-21],[s,r]=n?i.friend:[i.x,i.z],o=e===21?4.52:e===22?4.65:4,a=i.x+Math.sin(i.yaw)*o-s,c=r-i.z+Math.cos(i.yaw)*o,l=Math.atan2(a,c);return t&&(s-=Math.sin(l)*1.6,r+=Math.cos(l)*1.6),{place:e,x:s,z:r,face:l}}var Yi,tf=Z(()=>{ea();hr();la();Yi=[{...pp,name:"\u5B69\u5B50\u4EEC\u7684\u96EA\u4EBA"},{...kp,name:"\u96EA\u5730\u8FFD\u9010"},{...Jc,name:"\u8857\u89D2\u76F8\u9047"},{...Kc,name:"\u9762\u5305\u623F\u95F2\u8C08"}]});function Ue(n,e=10,t=!1,i=!1,s=!1,r=!1,o=!1){if(o&&e===11)return rp(n);if(r&&e===18)return{place:e,x:-46+(n?-1.15:1.15),z:-48.3,face:Math.PI,ski:!0};if(r&&e===11)return{place:e,x:60+(n?1:-1),z:-37,face:0};if(s&&e===2)return{place:e,x:n?.56:-.83,z:n?105.84:105.56,face:n?-1.04:-1.015};if(s&&e===5)return{place:e,x:n?-2.36:-3.26,z:n?24.2:23.56,face:n?-.031:-.052};if(Yi[e-21])return Bp(n,e,t);if(e===Ss)return ro(n,t);let a=Xi[e];return i&&e===17?{place:e,x:n?1.3:-2.6,z:11.8,face:n?-.28:.51}:i&&e===11&&n?{place:e,x:61.5,z:-37.3,face:-.32}:t&&e===10?n?{place:e,x:18.6,z:124.63,face:1.391}:{place:e,x:19.22,z:123.65,face:Math.PI/2}:t&&e===1?n?{place:e,x:7.82,z:113.94,face:-.16}:{place:e,x:6.85,z:113.32,face:0}:e===10&&n?{place:e,x:22.72,z:125.59,face:-.27}:e===1&&n?{place:e,x:8.92,z:110.55,face:-.69}:{place:e,x:a.x,z:a.z,face:a.yaw}}var Vp,ji=Z(()=>{Ko();tf();Qt();Ts();Vp={place:10,x:23.48,z:126.5,face:-.696}});function dM(n,e=In){let t=0,i=e.root.xyz;for(let s of n){let r=e[s].xyz;t+=Math.hypot(...r.map((o,a)=>o-i[a])),i=r}return t}function z0(n,e){return{kind:n,id:e,...n==="stage"?{count:0,beats:[],echo:[],wide:!1,miss:!1}:n==="cocoa"?{count:0,cups:[],order:[0,1,2],cup:null,miss:!1}:n==="bake"?{count:0,axis:[0,0],eyes:[null,null],elapsed:0}:n==="sled"?{count:0,switcher:0,turn:0,slow:!1,sign:!1,crashes:0,crashed:!1}:{path:[],tips:["root","root"],cord:[6,6],plug:[!1,!1]}}}var ii,si,Ta,br,P0,k0,L0,zf,Qi,Ea,In,I0,D0,Nf,U0,Pn=Z(()=>{ii={bake:{title:"\u59DC\u997C\u51FA\u7089",stamp:"\u6E29\u6696",reward:"\u59DC\u997C\u5E97\u5F00\u5F20\u4E86",icon:"\u2668"},sled:{title:"\u9001\u978B\u4E0B\u5761",stamp:"\u6B22\u4E50",reward:"\u51B0\u978B\u9001\u5230\u6E56\u5CB8\u4E86",icon:"\u266B"},wire:{title:"\u7ED5\u6811\u7275\u706F",stamp:"\u661F\u5149",reward:"\u706F\u7EBF\u63A5\u597D\u4E86",icon:"\u2606"},stage:{title:"\u4E50\u53F0\u63A5\u62CD",stamp:"\u6B22\u4E50",reward:"\u9F13\u624B\u767B\u53F0\u4E86",icon:"\u266B",fair:!0},cocoa:{title:"\u53EF\u53EF\u4EAD\u914D\u676F",stamp:"\u6E29\u6696",reward:"\u70ED\u53EF\u53EF\u5F00\u5F20\u4E86",icon:"\u2668",fair:!0}},si=(n,e)=>(n.completed??n.stamps).includes(e),Ta=(n,e)=>n.stamps.some(t=>ii[t].stamp===ii[e].stamp),br=n=>n==="bake"?"shop":ii[n]?.fair?n:null,P0=["\u5706\u773C","\u772F\u773C","\u661F\u773C"],k0=["\u732B\u722A","\u96EA\u82B1","\u7231\u5FC3"],L0=["\u677E\u679D\u5C0F\u5F84","\u7ED5\u8FC7\u96EA\u4EBA"],zf=[[-2,1],[2,-2],[-1,-1]],Qi=[-1,1,-1],Ea=n=>n.count<3&&(n.targets||zf)[n.count].every((e,t)=>e===n.axis[t]),In={root:{name:"\u6811\u5E72",xyz:[0,2.36,1.1]},pine:{name:"\u897F\u677E\u679D",xyz:[-4.84,2.48,2.95]},cone:{name:"\u4E1C\u677E\u679D",xyz:[4.84,2.48,2.95]},left:{name:"\u897F\u94DC\u67F1",xyz:[-1.677,1.423,8.383]},snow:{name:"\u7EA2\u9505\u96EA\u4EBA",xyz:[0,.91,8.44]},right:{name:"\u4E1C\u94DC\u67F1",xyz:[1.677,1.423,7.617]},band:{name:"\u9F13\u624B\u706F\u6846",xyz:[6.2,2.55,5.7]},join:{name:"\u6811\u524D",xyz:[0,1.86,5.45]}},I0=["pine","cone","left","snow","right"],D0=n=>n.band?I0.concat("band"):I0,Nf=(n,e)=>n.path.filter(t=>t.seat===e).map(t=>t.hook);U0=(n,e,t,i)=>Math.max(0,Math.ceil(dM([...Nf(n,e),t],i)-n.cord[e]))});function Gf(n){for(let e=1;e<Vf.length;e++){let[t,i]=Vf[e-1],[s,r]=Vf[e];if(n<=s)return i+(r-i)*(.5-.5*Hf(yM*Nt((n-t)/(s-t),0,1)))}return 0}function nm(n,e){if(!n.flight)return 0;let{at:t,duration:i,h:s}=n.flight,r=Nt((e-t)/i,0,1);return(1-r)*(s+4.905*i*i*r)}function Wf(n){return{d:0,x:n?2.5:-2.5,v:0,side:0,edging:0,slow:0,boost:0,brake:0,flight:null,ramp:-1,lane:0,jumps:0,clean:0,hits:0,pads:0,cleared:0,done:!1,time:null,note:"",serial:0,at:-1}}var Nt,K0,Hf,yM,Vf,Q0,ka,J0,Er,La,Da,em,tm,Xf=Z(()=>{Nt=(n,e,t)=>Math.min(t,Math.max(e,n)),{sin:K0,cos:Hf,PI:yM}=Math,Vf=[[0,0],[12,0],[41,.61],[84,-.7],[127,.58],[174,-.76],[221,.8],[257,-.35],[288,-.82],[336,.76],[376,-.49],[403,0],[450,0]];Q0=n=>Gf(n+.5)-Gf(n-.5),ka=n=>.149+.031*Hf(n/23)+.026*K0(n/12),J0=[{x:0,z:0}];for(let n=1;n<=470;n++){let e=Gf(n-.5),t=J0[n-1];J0.push({x:t.x+K0(e),z:t.z-Hf(e)})}Er=[{d:56,x:0,w:4.7,h:1.02},{d:152,x:-2.25,w:3.55,h:1.32},{d:244,x:2.25,w:3.55,h:1.46},{d:362,x:0,w:5,h:1.65}],La=[[32,0,1.62],[60,0,3.52,"log"],[80,-3.88,1.84],[97,2.6,2.31],[122,-2.94,2.32],[133,3.93,1.61],[156,-2.25,3.1,"log"],[178,0,2.25],[204,3.27,2.52],[220,-3.25,2.4],[248,2.25,3.15,"log"],[273,-1.62,2.52],[296,2.94,2.34],[319,-3.61,1.92],[319,3.61,1.92],[341,0,2.05,"log"],[367,0,4.25,"log"],[390,0,2.05]].map(([n,e,t,i="rock"])=>({d:n,x:e,w:t,type:i})),Da=[19,70,110,165,191,231,262,285,308,332,379,403],em=3,tm=1.78});function Je(n){let{w:e,d:t}=be[n.kind];return{kind:"built",x:n.x,z:n.z,w:n.r%2?t:e,d:n.r%2?e:t}}function cn(n,e,t){let i=[e,t,-e,-t][n.r],s=[t,-e,-t,e][n.r];return{x:n.x+i,z:n.z+s}}function Pr(n){return be[n.kind].span?[-2,2].map(e=>({kind:"built",...cn(n,e,0),w:.38,d:.38})):[Je(n)]}function ai(n){return Rl.findIndex(([e,t,i,s])=>Math.abs(n.x-e)<=.5*(i-n.w)&&Math.abs(n.z-t)<=.5*(s-n.d))}function Zf(n,e,t){for(let i=1;i<e.length;i++){let s=0,r=1;for(let[o,a,c]of[[0,n.x,n.w/2+t],[1,n.z,n.d/2+t]]){let l=e[i-1][o]-a,f=e[i][o]-e[i-1][o];if(!f){if(Math.abs(l)<c)continue;s=2;break}let u=(-c-l)/f,d=(c-l)/f;s=Math.max(s,Math.min(u,d)),r=Math.min(r,Math.max(u,d))}if(s<=r)return!0}return!1}function VM(n){for(let[e,t]of BM)if(Cr(n,e))return t;return Math.hypot(Math.abs(n.x)+n.w/2,Math.abs(n.z)+n.d/2)>128?"\u8BF7\u7ED9\u73AF\u9547\u5217\u8F66\u7559\u51FA\u94C1\u8F68":Ce(0,0,n)<8?"\u661F\u5149\u6811\u7684\u6811\u6839\u548C\u706F\u7EF3\u9700\u8981\u7559\u7A7A":Al.some(([e,t])=>Zf(n,t,e/2))||Cl.slice(0,4).some(e=>Zf(n,e.points,1.25))?"\u522B\u6321\u4F4F\u8857\u9053\u548C\u6B65\u884C\u8DEF\u7EBF":ai(n)<0?"\u8BF7\u628A\u6574\u4E2A\u5E95\u5EA7\u79FB\u8FDB\u91D1\u7EBF\u5185":Xi.some(e=>Ce(e.x,e.z,n)<1.7)?"\u8FD9\u91CC\u8981\u7559\u7ED9\u65C5\u5BA2\u843D\u811A":He.some(e=>Cr(e,n,e.kind==="fir"?1.35:.48))||pn.some(e=>Ce(e.x,e.z,n)<e.r+.6)?"\u78B0\u5230\u539F\u6709\u7684\u623F\u5C4B\u6216\u6811\u4E86":""}function Jf(n,e){for(let t=Math.max(1,Math.ceil(e.z-e.d/2+Ba-.66));t<=Math.min(Qf-2,e.z+e.d/2+Ba+.66);t++){let i=Math.max(1,Math.ceil(e.x-e.w/2+Oa-.66)),s=Math.min(Bt-2,Math.floor(e.x+e.w/2+Oa+.66));i<=s&&n.fill(1,t*Bt+i,t*Bt+s+1)}}function Tm(n){let e=He.concat(n.filter(Rr).flatMap(Pr));return[[20.35,124.35],[22.72,125.59]].every(([t,i])=>{let s={x:t,z:i};return[[17.5,122],[17.5,118],[18.5,117],[18.5,115],[14,115],[0,116]].every(([r,o])=>!Wn(s,r-s.x,o-s.z,!1,e))})}function WM(){if(oi)return oi;oi=new Uint8Array($f);for(let n=0;n<$f;n++){let e=n%Bt,t=Math.floor(n/Bt);(e===0||e===Bt-1||!t||t===Qf-1||Math.hypot(e-Oa,t-Ba)>128)&&(oi[n]=1)}for(let n of He)Jf(oi,n);for(let{x:n,z:e,r:t}of pn)Jf(oi,{x:n,z:e,w:t*2,d:t*2});return oi}function kr(n,e=[]){let t=WM().slice(),i=GM.concat(e);for(let c of n)if(Rr(c)){for(let l of Pr(c))Jf(t,l);if(be[c.kind].door){let l=Em(c);i.push([c.id||"\u9884\u89C8\u5165\u53E3",l.x,l.z])}}let s=Sm(0,116),r=0,o=0;for(t[s]||(jf[o++]=s,t[s]=2);r<o;){let c=jf[r++];for(let l=0;l<4;l++){let f=c+XM[l];t[f]||(jf[o++]=f,t[f]=2)}}let a=i.filter(([,c,l])=>t[Sm(c,l)]!==2).map(c=>c[0]);return(!(HM??=Tm([]))||n.some(c=>Rr(c)&&c.z>103)&&!Tm(n))&&a.push("\u7AD9\u53F0"),{missing:a,count:o,targets:i}}function qM(n,e){return e.some(t=>t&&Ce(t.x,t.z,n)<.85)}function Va(n,e,t=[]){if(!e||!Object.hasOwn(be,e.kind)||!Ir(e))return"\u8BF7\u9009\u62E9\u534A\u7C73\u683C\u70B9\u4E0E\u6B63\u786E\u671D\u5411";let i=n.filter(s=>s.id!==e.id&&Rr(s));if(!e.packed){let s=Je(e),r=VM(s);if(r)return r;for(let o of i)if(Cr(s,Je(o),.4))return"\u4E0E\u300C"+be[o.kind].name+"\u300D\u91CD\u53E0\uFF0C\u632A\u5F00\u4E00\u70B9";if(qM(s,t))return"\u65C5\u5BA2\u7AD9\u5728\u8FD9\u91CC\uFF0C\u8BF7\u7A0D\u5FAE\u8BA9\u4E00\u8BA9";i.push(e);for(let o of i)if(be[o.kind].door){let a=Em(o,.94),c={...a,w:o.r%2?1.88:2,d:o.r%2?2:1.88};if(i.some(l=>l!==o&&Cr(c,Je(l),.26))||He.some(l=>Cr(c,l,.3))||pn.some(l=>Ce(l.x,l.z,c)<l.r+.3))return"\u8BF7\u7ED9\u300C"+be[o.kind].name+"\u300D\u7684\u95E8\u53E3\u7559\u6761\u8DEF"}}return kr(i).missing.length?"\u8FD9\u91CC\u4F1A\u5207\u65AD\u5165\u53E3\u4E0E\u8857\u9053\u7684\u8FDE\u63A5":""}function Ye(n,e,t){let i=n.find(o=>o.id===e&&!o.packed);if(!i)return null;let s=n.filter(Rr).flatMap(Pr).concat(He),r=be[i.kind].door;for(let o of r?[6,5,4,3,2,1.5]:[3.6,2.5,1.5])for(let a of[t?.82:-.82,0]){let c=cn(i,a,be[i.kind].d/2+o);if(!(s.some(l=>Ce(c.x,c.z,l)<.5)||pn.some(l=>Math.hypot(c.x-l.x,c.z-l.z)<l.r+.5))&&!(c.x<-30&&c.z<-10&&c.z>-56)&&!s.some(l=>Math.abs(l.x-i.x)+Math.abs(l.z-i.z)>.01&&Zf(l,[[i.x,i.z],[c.x,c.z]],.32)))return{...c,place:5,face:Math.atan2(i.x-c.x,c.z-i.z)}}return null}var be,OM,Rr,rs,Kf,Ir,Em,Cr,BM,Bt,Qf,Oa,Ba,$f,Sm,jf,oi,GM,HM,XM,li=Z(()=>{Se();Qt();be={shop:{name:"\u59DC\u997C\u5E97",category:"\u5546\u94FA",w:8,d:6,h:6.1,door:!0,joint:!0},stage:{name:"\u4E50\u53F0",category:"\u6B22\u4E50",w:6,d:4,h:4.2,door:!0,joint:!0,fair:!0},cocoa:{name:"\u53EF\u53EF\u4EAD",category:"\u6E29\u6696",w:5,d:4,h:4.3,door:!0,joint:!0,fair:!0},hearth:{name:"\u58C1\u7089",category:"\u5BB6\u5177",w:1.5,d:1.5,h:2,fair:!0},lounger:{name:"\u53CC\u4EBA\u8EBA\u6905",category:"\u5BB6\u5177",w:2.5,d:2,h:1.3,fair:!0},wreath:{name:"\u51AC\u9752\u82B1\u73AF",category:"\u96C6\u5E02",w:1.5,d:1,h:1.8,fair:!0,prize:!0},fox:{name:"\u96EA\u72D0\u6446\u4EF6",category:"\u96C6\u5E02",w:1.5,d:1.5,h:1.1,fair:!0,prize:!0},cabin:{name:"\u5C16\u9876\u5C0F\u5C4B",category:"\u4F4F\u5B85",w:6,d:5,h:5.6,door:!0},fir:{name:"\u96EA\u677E",category:"\u6811\u6728",w:2.5,d:2.5,h:4.9},lamp:{name:"\u6696\u706F",category:"\u8DEF\u706F",w:1,d:1,h:2.76},stand:{name:"\u70ED\u996E\u644A",category:"\u644A\u4F4D",w:3.5,d:2.5,h:3.02,door:!0},bench:{name:"\u7EFF\u957F\u6905",category:"\u5BB6\u5177",w:2.5,d:1,h:1.1},den:{name:"\u5C0F\u732B\u7A9D",category:"\u5BB6\u5177",w:1.5,d:1.5,h:1.1},gifts:{name:"\u793C\u7269\u5806",category:"\u8282\u5E86",w:1.5,d:1,h:1.06},avenue:{name:"\u53CC\u5934\u8DEF\u706F",category:"\u706F\u9970",w:2,d:1,h:3.33,decor:!0},festoon:{name:"\u661F\u5149\u706F\u6761",category:"\u706F\u9970",w:4.5,d:1,h:3.28,decor:!0,span:!0},rainbow:{name:"\u5F69\u7403\u706F\u6761",category:"\u706F\u9970",w:4.5,d:1,h:3.28,decor:!0,span:!0},lantern:{name:"\u96EA\u5730\u63D0\u706F",category:"\u706F\u9970",w:1,d:1,h:1.25,decor:!0},starTree:{name:"\u661F\u706F\u6811",category:"\u706F\u9970",w:2.5,d:2.5,h:4.14,decor:!0},roses:{name:"\u73AB\u7470\u82B1\u4E1B",category:"\u82B1\u6728",w:2,d:1.5,h:1.02,decor:!0},snowdrop:{name:"\u94C3\u5170\u82B1\u4E1B",category:"\u82B1\u6728",w:1.5,d:1,h:.81,decor:!0},planter:{name:"\u6728\u7BB1\u82B1\u575B",category:"\u82B1\u6728",w:2.5,d:1,h:1.14,decor:!0},holly:{name:"\u51AC\u9752\u704C\u6728",category:"\u82B1\u6728",w:2,d:1.5,h:1.26,decor:!0},birch:{name:"\u767D\u6866\u6811",category:"\u82B1\u6728",w:2.5,d:2,h:4.9,decor:!0},snowman:{name:"\u56F4\u5DFE\u96EA\u4EBA",category:"\u73A9\u96EA",w:2,d:1.5,h:2.34,decor:!0},bunny:{name:"\u96EA\u5154",category:"\u73A9\u96EA",w:1.5,d:1,h:1.27,decor:!0},sled:{name:"\u7EA2\u96EA\u6A47",category:"\u73A9\u96EA",w:2.5,d:1.5,h:1.04,decor:!0},igloo:{name:"\u96EA\u7403\u5821",category:"\u73A9\u96EA",w:3,d:3,h:1.92,decor:!0},mailbox:{name:"\u7EA2\u90AE\u7B52",category:"\u8857\u5177",w:1,d:1,h:1.79,decor:!0},fence:{name:"\u767D\u6805\u680F",category:"\u8857\u5177",w:2.5,d:.5,h:1.13,decor:!0},signpost:{name:"\u6728\u8DEF\u724C",category:"\u8857\u5177",w:2,d:1,h:2.4,decor:!0},birdhouse:{name:"\u5582\u9E1F\u5C4B",category:"\u8857\u5177",w:1.5,d:1,h:2.26,decor:!0}},OM=n=>Math.round(n*2)/2,Rr=n=>!n.packed,rs=n=>({x:n.x,z:n.z,r:n.r}),Kf=(n,e)=>n.x===e.x&&n.z===e.z&&n.r===e.r,Ir=n=>n&&[n.x,n.z].every(e=>Number.isFinite(e)&&Math.abs(e)<=150&&e===OM(e))&&[0,1,2,3].includes(n.r);Em=(n,e=1.5)=>cn(n,0,be[n.kind].d/2+e),Cr=(n,e,t=0)=>Math.abs(n.x-e.x)<(n.w+e.w)/2+t&&Math.abs(n.z-e.z)<(n.d+e.d)/2+t;BM=[[{x:0,z:120,w:34,d:16},"\u8FD9\u91CC\u6321\u4F4F\u4E86\u53BB\u8F66\u7AD9\u7684\u8DEF"],[{x:22,z:123,w:16,d:13},"\u8BF7\u7559\u51FA\u7AD9\u53F0\u548C\u94DC\u94C3\u7684\u4F4D\u7F6E"],[{x:0,z:-127,w:24,d:42},"\u5317\u6865\u4E24\u5934\u90FD\u8981\u7559\u51FA\u901A\u9053"],[{x:81,z:85,w:15,d:17},"\u8BF7\u7ED9\u6EAA\u6865\u7684\u6865\u5934\u8BA9\u8DEF"],[{x:60,z:-48,w:52,d:40},"\u7559\u51FA\u51B0\u9762\u548C\u4E0A\u4E0B\u5CB8\u7684\u5730\u65B9"],[{x:-14,z:-37,w:13,d:16},"\u949F\u697C\u7684\u7EF3\u4E0B\u8981\u7559\u7A7A"],[{x:-46,z:-33,w:32,d:46},"\u8FD9\u91CC\u662F\u53CC\u677F\u96EA\u5761\uFF0C\u8BF7\u5F80\u4E1C\u632A"]];Bt=185,Qf=220,Oa=92,Ba=90,$f=Bt*Qf,Sm=(n,e)=>Math.round(n)+Oa+Bt*(Math.round(e)+Ba),jf=new Int32Array($f);GM=[["\u8F66\u7AD9",0,116],["\u6E29\u6696",-66,88],["\u6B22\u4E50",60,-30],["\u661F\u5149",0,12],["\u949F\u697C",-12,-24],["\u4E3B\u8857",0,43]];XM=[1,-1,Bt,-Bt]});var Rm={};Ht(Rm,{lifetime:()=>Cm,newTown:()=>tu,yard:()=>ze});import{randomBytes as YM}from"node:crypto";function Ga(n,e,t){let i=be[n];return{id:e,kind:n,...rs(t),v:1,by:null,packed:!1,sign:i.name,opened:!1,stamp:null,events:[],gifts:[],hooks:[{u:-.32*i.w,y:i.h*.5,v:i.d*.43},{u:.32*i.w,y:i.h*.5,v:i.d*.43}]}}function tu(n){let e={version:0,sample:n,items:[],last:[null,null],receipts:[]};if(n){let t=Ga("shop","home",{x:32,z:39,r:0});Object.assign(t,{opened:!0,sign:"\u7CD6\u971C\u5C0F\u718A",stamp:"\u6E29\u6696",events:["\u5F00\u5F20\u7167"],gifts:["sample-post"]}),e.items.push(t);for(let[i,s,r,o]of[["bench",25,42,0],["lamp",28,43,0],["lamp",36,43,0],["den",37.5,41,0],["fir",25,38,0],["fir",39,37,0],["cabin",22,30,0],["stand",44,42,3],["gifts",38.5,44,0]])e.items.push(Ga(i,"example"+e.items.length,{x:s,z:r,r:o}))}return e}function ze(n,e,t){let i=[null,null],s=[null,null],r=[0,0],o=()=>({drafts:i,flags:s});function a(){let h=n.data.town;return{town:{sample:h.sample,...h.free&&{free:!0},version:h.version,items:h.items.map(Am),last:h.last.map(p=>p&&{id:p.id,v:p.v})},...o()}}function c(h,p,m,g){for(let _ of n.peers)_&&_.send({type:"yard",...o(),..._===h?{ack:p?.id,error:m}:{},note:g})}function l(h){i[h]=s[h]=null,i[1-h]&&(i[1-h].offer=null)}function f(h){for(let p of[0,1])i[p]&&r[p]<=h&&(i[p]=null,c(null,null,null,(p?"\u4E59":"\u7532")+"\u5EA7\u5DF2\u677E\u624B\uFF0C\u7269\u4EF6\u53EF\u91CD\u65B0\u9009\u53D6"))}function u(){return n.data.town.items.filter(h=>!h.packed).flatMap(Pr)}function d(h,p,m){let{data:g}=n,{town:_}=g,{items:y}=_,x=h.seat,w=1-x,T=H=>h.send({type:"yard",...o(),ack:p.id,error:H});if(!me(p.id))return T("\u8BF7\u91CD\u65B0\u9009\u62E9\u64CD\u4F5C");if(_.receipts.includes(x+p.id))return t(n,{peer:h,id:p.id});if(!n.decor&&!_.free&&!_.sample&&g.notes.length!==6)return T("\u4E24\u4EBA\u5408\u594F\u516D\u97F3\u540E\u5C31\u80FD\u5EFA\u9020");f(m);let b=H=>y.find(Y=>Y.id===H),M=H=>i.some(Y=>Y?.o.id===H),E=g.players.map(H=>H?.pose),R=H=>Va(y,H.o,E),A=()=>{r[x]=m+Cm,c(h,p)};if(p.op==="flag"){if(!Ir(p))return T("\u8BF7\u5728\u9547\u5185\u9009\u62E9\u4F4D\u7F6E");s[x]={...rs(p),seat:x},c(h,p);return}if(p.op==="pull"){s[x]=null,c(h,p);return}if(p.op==="visit"){let H=b(p.item);if(!H||H.v!==p.v||i[x])return T("\u5E03\u7F6E\u6709\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u4E00\u6B21");let Y=Ye(y,p.item,x);if(!Y)return T("\u95E8\u524D\u592A\u7A84\uFF0C\u5148\u4ECE\u8857\u533A\u8D70\u8FC7\u53BB");g.players[x].pose=Y,n.dirty=!0,h.movedAt=m,h.budget=.65,h.send({type:"arrival",pose:Y,ack:p.id,name:H.sign}),n.peers[w]?.send({type:"motion",pose:Y,jump:!0});return}if(p.op==="take"||p.op==="undo"){if(i[x])return T("\u5148\u653E\u4E0B\u624B\u4E2D\u7684\u7269\u4EF6");let H=p.op==="undo",Y=_.last[x];if(H&&(!Y||Y.id!==p.item||Y.v!==p.v))return T("\u53EA\u80FD\u64A4\u56DE\u81EA\u5DF1\u7684\u4E0A\u4E00\u6B65");let K=b(p.item),L;if(p.item!=null||H){if(!K||K.v!==p.v)return T("\u8FD9\u4EF6\u5E03\u7F6E\u5DF2\u88AB\u6539\u8FC7\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");if(M(K.id))return T("\u540C\u4F34\u6B63\u5728\u632A\u8FD9\u4EF6"+be[K.kind].name);if(H){if(K.by!==x)return T("\u540C\u4F34\u5DF2\u7ECF\u6539\u8FC7\u8FD9\u4EF6\u5E03\u7F6E");L=Y.before||{...K,packed:!0}}else L={...K,packed:!1}}else{if(!Object.hasOwn(be,p.kind)||typeof p.kind!="string"||!Ir(p))return T("\u8BF7\u9009\u62E9\u6728\u7BB1\u91CC\u7684\u7269\u4EF6");let W=be[p.kind],ee=g.festival?.fair;if(W.decor&&!n.decor)return T("\u8BF7\u4F7F\u7528\u65B0\u7248\u96EA\u677E\u9547");if(W.fair&&!ee||W.prize&&!_.free&&!ee?.prizes.includes(p.kind))return T("\u8BF7\u5148\u5230\u96C6\u5E02\u8D62\u5F97\u8FD9\u4EF6\u88C5\u9970");if(W.joint&&y.some(P=>P.kind===p.kind))return T(W.name+"\u5DF2\u6709\u5E97\u5740\uFF0C\u8BF7\u4ECE\u5DF2\u6446\u7269\u4EF6\u91CC\u79FB\u52A8");if(y.length>=96)return T("\u6728\u7BB1\u5DF2\u6EE1\uFF0C\u8BF7\u5148\u632A\u52A8\u5DF2\u6709\u7269\u4EF6");L=Ga(p.kind,eu(),p)}if(be[L.kind].joint&&i[w]?.o.kind===L.kind)return T("\u540C\u4F34\u6B63\u5728\u4E3A"+be[L.kind].name+"\u9009\u5740");i[x]={key:eu(),seat:x,o:Am(L),source:K?.v||0,undo:H,offer:null,step:0},A();return}let C=p.op==="agree"||p.op==="decline",v=C?w:x,S=i[v];if(!S||S.key!==p.key)return T("\u65B9\u6848\u5DF2\u53D8\u5316\u6216\u677E\u624B\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");if(p.op==="cancel"){i[x]=null,c(h,p);return}if(p.op==="move"||p.op==="pack"){if(S.undo||!Ir(p))return T("\u8BF7\u64A4\u9500\u672C\u6B21\u9009\u62E9\u540E\u91CD\u8BD5");let H=p.op==="pack";if(H&&(!S.source||b(S.o.id)?.packed))return T("\u8FD9\u4EF6\u7269\u54C1\u5DF2\u5728\u6728\u7BB1\u91CC");Object.assign(S.o,H?rs(b(S.o.id)):rs(p),{packed:H}),S.step++,S.offer=null,A();return}if(C){if(!n.pair||!S.offer||S.offer!==p.offer)return T("\u5BF9\u65B9\u6539\u8FC7\u65B9\u6848\uFF0C\u8BF7\u91CD\u65B0\u67E5\u770B");if(p.op==="decline"){S.offer=null,c(h,p,null,"\u540C\u4F34\u60F3\u6362\u4E2A\u65B9\u6848\uFF0C\u53EF\u4EE5\u7EE7\u7EED\u632A\u52A8");return}}else if(p.op!=="submit"||p.step!==S.step||!Kf(p,S.o)||p.pack!==S.o.packed)return T("\u843D\u70B9\u5DF2\u53D8\uFF0C\u8BF7\u6838\u5BF9\u540E\u518D\u653E");let I=b(S.o.id);if((I?.v||0)!==S.source)return T("\u539F\u7269\u4EF6\u5DF2\u53D8\uFF0C\u8BF7\u91CD\u65B0\u9009");if(!S.undo&&I&&I.packed===S.o.packed&&Kf(S.o,I))return T("\u8FD8\u5728\u539F\u5904\uFF0C\u632A\u4E00\u4E0B\u6216\u8F6C\u4E2A\u65B9\u5411");if(!I&&y.length>=96)return T("\u6728\u7BB1\u5DF2\u6EE1\uFF0C\u8BF7\u79FB\u52A8\u5DF2\u6709\u7269\u4EF6");let k=R(S);if(k){S.offer=null,c(h,p,k,k);return}if(be[S.o.kind].joint&&!_.free){if(!n.pair)return T("\u7B49\u540C\u4F34\u5230\u7AD9\uFF0C\u4E00\u8D77\u786E\u8BA4\u5E97\u5740");if(!C){S.offer=eu(),A();return}}else if(C)return T("\u8FD9\u4EF6\u7269\u54C1\u53EF\u4EE5\u76F4\u63A5\u653E\u7F6E");let U={...I||Ga(S.o.kind,S.o.id,S.o),...rs(S.o),packed:S.o.packed,by:v,v:S.source+1},N=I?y.map(H=>H.id===U.id?U:H):y.concat(U),z=_.last.slice();z[v]=S.undo?null:{id:U.id,v:U.v,before:I||null};let B={..._,version:_.version+1,items:N,last:z,receipts:_.receipts.slice(-63).concat(x+p.id)};if(!e(n,{...g,revision:g.revision+1,town:B}))return T("\u6CA1\u6709\u4FDD\u5B58\u6210\u529F\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21");i[v]=null;for(let H of[0,1])s[H]?.x===U.x&&s[H].z===U.z&&(s[H]=null);t(n,{peer:h,id:p.id})}return{view:a,act:d,leave:l,expire:f,solids:u,hasDraft:h=>h==null?!!(i[0]||i[1]):!!i[h]}}var Cm,eu,Am,Ha=Z(()=>{li();vt();Cm=45e3,eu=()=>YM(12).toString("hex");Am=({gifts:n,events:e,...t})=>({...t,mail:n.length,mailbox:t.packed&&n.length>0,moments:e.length})});function ci(n){let e=Im(n,"stage"),t=Im(n,"cocoa"),i=null,s=null,r=null;if(e&&Ye(n,e.id,0)&&Ye(n,e.id,1)&&(i=n.find(o=>o.kind==="lamp"&&Pm(e,o))??null),t){let o=n.filter(a=>["hearth","lounger","bench"].includes(a.kind)&&Pm(t,a));for(let a of o){if(a.kind==="hearth")continue;let c=o.find(f=>f.kind==="hearth"&&Math.hypot(f.x-a.x,f.z-a.z)<=6);if(!c)continue;let l=cn(a,0,2);if(!kr(n,[["seat",l.x,l.z]]).missing.length&&Ye(n,a.id,0)&&Ye(n,a.id,1)){s=c,r=a;break}}}return{stage:e,cocoa:t,lamp:i,fire:s,seat:r}}function Wa(n,e,t){if(!Number.isInteger(e)||!Number.isInteger(t)||e<0||t<0||e>=n.length||t>=n.length||e===t||n[e]==null||n[e]!==n[t])return null;let i=n.length===24?6:4,s=n.length/i,r=a=>[a%i,Math.floor(a/i)],o=[[r(e)]];for(let a of o){let[c,l]=a.at(-1);for(let[f,u]of[[0,1],[0,-1],[1,0],[-1,0]]){if(a.length>1&&(a.at(-2)[0]===c?!f:!u))continue;let d=c+f,h=l+u;for(;d>=-1&&d<=i&&h>=-1&&h<=s;d+=f,h+=u){let p=[...a,[d,h]];if(d>=0&&d<i&&h>=0&&h<s){if(h*i+d===t)return p;if(n[h*i+d]!=null)break}a.length<3&&o.push(p)}}}return null}function su(n){for(let e=0;e<n.length;e++)for(let t=e+1;t<n.length;t++)if(Wa(n,e,t))return[e,t]}var nu,iu,km,Im,Pm,Lr=Z(()=>{Se();li();nu=["\u8393\u7EA2\u5706","\u677E\u7EFF\u661F","\u871C\u91D1\u5FC3"],iu=[2,3,1,3,2,1],km=n=>n?1200:650,Im=(n,e)=>n.find(t=>t.kind===e&&!t.packed&&t.opened),Pm=(n,e)=>!e.packed&&ai(Je(n))===ai(Je(e))&&Ce(e.x,e.z,Je(n))<=6});function ru(n){let[e,t]=n.first,[i,s]=n.beats;return n.solo?[e,i,t,s,t,i,e,s,e,t,s,i].map(r=>[n.seat,r]):[[0,e],[1,i],[2,t],[1,s],[0,t],[1,i],[0,e],[2,s]]}function Dm(n,e){let t=n.finale!=null,i=t&&n.solo&&!Ke(n),s=Ke(n)?1100:i?[820,720,630][Math.min(2,Math.floor(n.finale/4))]:t?820:n.count?615:720,r=i&&n.barAt||0,o=Math.max(0,e-r)/s,a=Math.floor(o),c=o-a,l=a%4,[f,u]=t?ru(n)[n.finale]??[n.seat,null]:n.beats.length<2?[n.count,null]:[1-n.count,n.beats[n.echo.length]],d=t?n.finale<4?.29:.245:.5,h=Ke(n)||(t?n.lastHit!==a&&e>=r&&Math.abs(c-.5)<=d:l===u);return{who:n.solo?n.seat:f,note:u,pulse:l,phase:c,hit:h,cycle:a,duration:s,range:d,offset:r,perfect:!Ke(n)&&Math.abs(c-.5)<.115}}function ou(n){let e=n.order[n.count];return!n.solo||!n.count?[e]:n.count===1?[n.order[2]]:[n.order[0],n.order[1]]}function au(n,e){let t=n.order[n.count],i=n.sugar!=null,s=i?.5:[.54,.76,.66][t],r=Ke(n)?.49:Math.min(.26,.131-.021*n.count+.018*(n.spills||0)),o=e/(530-60*n.count)+(n.solo?Math.PI/2:0),a=i?.5+.5*Math.sin(o+(n.solo&&n.count===2?.27*Math.sin(o*2):0)):Um(e,1970-190*n.count);return{target:s,range:r,value:a,hit:Ke(n)||Math.abs(a-s)<=r}}function ZM(n,e){return n.outdoor?jM[e]+(e?((n.serial+e*5)%3-1)*.29:0):[5,6,4,6,5,4][e]}function Fm(n,e){let t=Math.min(n.step,Xa(n)-1),i=ZM(n,t),s=t<2||n.shelter?0:(t%2?-1:1)*(.36+.092*t),r=Lm[t+1]-Lm[t],o=1.24+s-r*.42,a=n.slow?2960:1790-Math.min(7,t)*72,c=Um(e,a),l=o+c*7.2,f=(n.slow?1.24:1.04-.055*t)+Math.min(.21,(n.retries||0)*.07),u=l-i,d=n.outdoor&&t%3===2?t===5?-.43:.43:0,h=!!d&&Math.abs(u-d)<.21&&Math.abs(u)<=f;return{gap:i,wind:s,speed:a,radius:f,distance:l,error:u,value:c,star:d,caught:h,starAt:(i+d-o)/7.2,target:(i-o)/7.2,range:f/7.2,hit:Math.abs(u)<=f,perfect:Math.abs(u)<.31}}var Dr,Ke,Um,zm,Nm,lu,Xa,Lm,jM,qa=Z(()=>{Dr=n=>n==="stage"||n==="cocoa",Ke=n=>n.wide||!n.trial;Um=(n,e)=>1-Math.abs(1-Math.max(n,0)/e%2),zm=n=>n.solo?n.seat:n.count%2;Nm=n=>ou(n)[n.layer||0];lu=n=>n.tiles.length/2,Xa=n=>n.outdoor?9:6,Lm=[0,.66,.13,1.05,.54,.03,.76,.25,.93,.38],jM=[4.1,5.5,3.7,6,4.5,5.8,3.8,5.4,6.3]});function Dn(n,e){n.miss=!e,e?(n.combo++,n.best=Math.max(n.best,n.combo)):(n.misses++,n.combo=0)}function cu(n){n.outdoor=!0,n.kind==="cocoa"&&(n.level??=null,n.sugar??=null),n.misses??=0,n.best??=0,n.combo??=0}function fu(n,e,t,i,s,r){let{op:o,value:a}=t,c=s-i.at;if(o==="wide"){n.wide=!0,n.miss=!1;return}if(n.kind==="stage"){let h=Dm(n,c);if(o!=="beat"||![0,1,2,3].includes(a))return"\u8BF7\u9009\u62E9\u4E00\u53EA\u4E50\u5668";if(h.who!==e&&h.who!==2)return"\u8F6E\u5230\u540C\u4F34\u4E86";if(n.finale!=null&&t.phrase!==n.finale)return"\u4E50\u53E5\u5DF2\u7ECF\u53D8\u5316";if(h.note==null){if(n.beats.includes(a))return"\u518D\u6311\u4E00\u4E2A\u4E0D\u540C\u7684\u9F13\u70B9";n.beats.push(a),n.beats.sort((p,m)=>p-m),n.miss=!1,n.beats.length===2&&(i.at=s);return}if(h.who===2&&n.chord===e)return"\u7B49\u540C\u4F34\u4E5F\u6572\u54CD\u8FD9\u53EA\u94C3";if(n.solo&&n.finale!=null&&!Ke(n)&&(n.lastHit===h.cycle||c<h.offset))return"\u7B49\u4E0B\u4E00\u62CD";if(!h.hit||h.note!==a){Dn(n,!1);return}if(n.finale!=null){if(!Ke(n)&&i.lastCycle===h.cycle)return"\u7B49\u4E0B\u4E00\u62CD";if(h.who===2&&n.chord==null){n.chord=e,i.chordAt=s;return}if(h.who===2&&!Ke(n)&&s-i.chordAt>h.duration*.72){n.chord=e,i.chordAt=s,Dn(n,!1);return}n.chord=null,i.lastCycle=h.cycle,n.solo&&(n.lastHit=h.cycle),n.solo&&(n.finale+1)%4===0&&!Ke(n)&&(n.barAt=h.offset+(h.cycle+1)*h.duration,i.lastCycle=n.lastHit=null),h.perfect&&(n.precise=(n.precise||0)+1),Dn(n,!0),++n.finale===ru(n).length&&r();return}h.perfect&&(n.precise=(n.precise||0)+1),Dn(n,!0),n.echo.push(a),n.echo.length===2&&(n.count===0?Object.assign(n,{count:1,first:n.beats,beats:[],echo:[]}):n.finale=0,i.at=s);return}let l=e===zm(n),f=n.solo||!l,u=au(n,c),d=[0,1,2].includes(a);if(o==="rotate"&&!n.count&&n.cup===null&&l){n.order.push(n.order.shift()),n.miss=!1;return}if(o==="cup"&&l&&n.cup===null&&d){let h=a===n.order[n.count];h&&(n.cup=a),Dn(n,h);return}if(o==="pour"&&l&&n.cup!=null&&n.level==null){if(!Number.isFinite(t.held)||t.held<0||t.held>12e4)return"\u8BF7\u91CD\u65B0\u62FF\u8D77\u58F6";let h=au(n,t.held);h.hit?(n.level=Ke(n)?h.target:h.value,!Ke(n)&&Math.abs(h.target-h.value)<.046&&(n.precise=(n.precise||0)+1)):n.spills=(n.spills||0)+1,Dn(n,h.hit);return}if(o==="sweet"&&f&&n.level!=null&&n.sugar==null&&d){let h=a===Nm(n);h&&(n.sugar=a,i.at=s),Dn(n,h);return}if(o==="drop"&&f&&n.sugar!=null){if(Dn(n,u.hit),!u.hit){n.spills=(n.spills||0)+1;return}if(!Ke(n)&&Math.abs(u.value-.5)<.05&&(n.precise=(n.precise||0)+1),n.solo){if(n.toppings[n.count].push(n.sugar),n.layer+1<ou(n).length){n.layer++,n.sugar=null,n.spills=0;return}n.layer=0}n.cups.push(n.cup),n.level=n.cup=n.sugar=null,n.spills=0,++n.count===3&&r();return}return"\u6309\u987A\u5E8F\u653E\u676F\u3001\u5012\u53EF\u53EF\u3001\u9009\u7CD6\u3001\u843D\u7CD6"}var Om=Z(()=>{qa()});var Bm=Z(()=>{Om()});function Vm(n,e){let t=new Set;for(let i=0;i<n.length;i++){let s=n[i];if(!(s==null||t.has(s))){for(let r=i+1;r<n.length;r++)if(n[r]===s&&Wa(n,i,r)){t.add(s);break}}}return Array.from(t)[e(t.size)]}function uu(n,e){let t=n.slice();for(let i=t.length-1;i>0;i--){let s=e(i+1);[t[i],t[s]]=[t[s],t[i]]}return su(t)?t:n.slice().sort((i,s)=>(i??9)-(s??9))}function Gm(n,e,t,i,s,r){let o=t.mode;if(o!=="match"&&o!=="roof")return"\u8BF7\u6311\u4E00\u5904\u644A\u4F4D";let a=n[o],c=o==="match";if(t.serialGame!==(a?.serial??0))return"\u8FD9\u4E00\u5C40\u53D8\u4E86\uFF0C\u770B\u770B\u65B0\u8FDB\u5EA6";let l=u=>{n.prizes.includes(u)||n.prizes.push(u)},f=!a||(c?a.end<=i||a.score===lu(a):a.step===Xa(a));if(t.op==="play"){if(!f)return"\u8FD9\u4E00\u5C40\u8FD8\u5728\u8FDB\u884C";let u=(a?.serial??0)+1;if(t.outdoor===!0){let d={outdoor:!0,serial:u,revision:0,best:0,combo:0};n[o]=c?{...d,tiles:uu(Array.from({length:24},(h,p)=>p%6),r),score:0,first:null,end:i+9e4,bonus:0,orders:0}:{...d,step:0,turn:e,falls:0,fallen:!1,centres:0},c&&(n[o].wanted=Vm(n[o].tiles,r));return}n[o]=c?{serial:u,tiles:uu([0,0,1,1,2,2,3,3,4,4,5,5],r),score:0,first:null,end:i+75e3}:{serial:u,step:0,turn:e,falls:0,fallen:!1,revision:0};return}if(f)return"\u8FD9\u4E00\u5C40\u5DF2\u7ED3\u675F\uFF0C\u5956\u54C1\u5DF2\u653E\u8FDB\u6728\u7BB1";if(c){let u=t.value;if(t.op!=="tile"||!Number.isInteger(u)||a.tiles[u]==null||a.score!==t.score)return"\u8BF7\u9009\u8FD8\u5728\u7684\u56FE\u6848";if(a.outdoor&&t.revision!==a.revision)return"\u8D27\u67B6\u6709\u53D8\u5316\uFF0C\u8BF7\u518D\u9009\u4E00\u6B21";a.outdoor&&a.revision++;let d=a.first;if(a.path=null,d===null||d===u){a.first=d===null?u:null,a.by=e,a.miss=!1;return}let h=Wa(a.tiles,d,u);if(!h){a.outdoor&&(a.combo=0),a.first=u,a.by=e,a.miss=!0;return}if(a.outdoor&&(a.delivered=a.wanted===a.tiles[u],a.delivered&&(a.orders=(a.orders||0)+1)),a.tiles[d]=a.tiles[u]=null,a.first=null,a.path=h,a.miss=!1,++a.score>=2&&l("wreath"),a.outdoor){let p=e!==a.by;if(a.combo=i-a.lastAt<5300?a.combo+1:1,a.best=Math.max(a.best,a.combo),a.lastAt=i,a.bonus=(p?3:0)+(a.combo>=3?2:0),a.end+=1e3*a.bonus,a.relay=p,a.score%3===0&&a.score<12)for(let m=0;m<6;m++){let g=[0,1,2,3].map(_=>a.tiles[_*6+m]).filter(_=>_!=null);for(let _=3;_>=0;_--)a.tiles[_*6+m]=g.pop()??null}}a.score<lu(a)&&(su(a.tiles)||(a.tiles=uu(a.tiles,r)),a.outdoor&&(a.wanted=Vm(a.tiles,r)))}else{if(t.revision!==a.revision)return"\u5C4B\u9876\u6709\u65B0\u811A\u5370\uFF0C\u91CD\u65B0\u770B\u4E00\u773C";if(t.op==="baton"&&e!==a.turn){a.turn=e,a.attempt=null,a.revision++;return}if(a.outdoor){if(t.op==="pace"){a.slow=!a.slow,a.revision++;return}if(t.op==="shelter"&&s&&e!==a.turn&&a.step>=2&&!a.shelter){a.shelter=!0,a.revision++;return}if(t.op!=="jump"||s&&e!==a.turn)return"\u8F6E\u5230\u540C\u4F34\uFF0C\u6216\u5148\u63A5\u68D2";if(!Number.isFinite(t.held)||t.held<0||t.held>12e4)return"\u8BF7\u91CD\u65B0\u84C4\u529B";if(i<a.landAt)return"\u7B49\u843D\u7A33\u540E\u518D\u8D77\u8DF3";let u=Fm(a,t.held);if(a.revision++,a.last=e,a.attempt=u.distance,a.fallen=!u.hit,a.landAt=i+1050,a.error=u.error,a.jump=(a.jump||0)+1,!u.hit){a.falls++,a.retries=(a.retries||0)+1,a.combo=0,a.turn=e;return}a.retries=0,a.shelter=!1,a.caught=u.caught,u.caught&&(a.stars=(a.stars||0)+1),u.perfect&&a.centres++,u.perfect||u.caught?a.combo++:a.combo=0,a.best=Math.max(a.best,a.combo),a.turn=s?1-e:e,++a.step===Xa(a)&&l("fox");return}if(t.op!=="jump"||![1,2,3].includes(t.value)||s&&e!==a.turn)return"\u8F6E\u5230\u540C\u4F34\uFF0C\u6216\u5148\u63A5\u68D2";if(a.revision++,a.last=e,a.attempt=t.value,a.fallen=iu[a.step]!==t.value,a.fallen){a.falls++,a.turn=e;return}a.turn=s?1-e:e,++a.step===iu.length&&l("fox")}}var Hm=Z(()=>{qa();Lr()});import{randomInt as $M}from"node:crypto";function Wm(n,e,t,i,s){return Gm(n,e,t,i,s,$M)}var Xm=Z(()=>{Hm()});function Ym(n,e){let t=n.town.items,i=t.find(s=>s.kind===(e.kind==="bake"?"shop":e.kind)&&!s.packed);n.players=n.players.map((s,r)=>{let o=r?1:-1,a=e.kind==="wire"?{x:o*2.33,z:10.45,place:17,face:-o*.26}:e.kind==="sled"?{x:-46+o*1.21,z:-48.1,place:5,face:Math.PI}:Ye(t,i.id,r)||s.pose;return{...s,pose:a}})}function jm(n,e){let t=Math.min(...n.dots,2),i=Math.sin((e-1220)/(450-t*43)),s=Math.min(.76,.55-.065*t+.045*(n.spills||0));return{index:t,swing:i,radius:s,hit:e>=720&&Math.abs(i)<=s}}var hu,Ya,qm,ja,Zm=Z(()=>{Pn();li();hu=["bake","sled","wire","stage","cocoa"],Ya={...In,root:{...In.root,xyz:[0,3.58,5.46]},pine:{...In.pine,xyz:[-5.27,2.59,3.61]},cone:{...In.cone,xyz:[5.27,2.59,3.61]},join:{...In.join,xyz:[0,1.86,6.57]}},qm=(n,e)=>!!n&&Object.hasOwn(In,e)&&Math.hypot(n.x-Ya[e].xyz[0],n.z-Ya[e].xyz[2])<=1.49,ja=n=>n.roll?.every(e=>e>=2)});function KM(n,e){return n.range?n.range*Math.sin(e*.002*Math.PI/n.period+n.d*.73):n.x}function e1(n,e,t,i){return Math.abs(e-n.d)<=1.11+(n.kind==="parcel"?.52:n.r*.8)&&Math.abs(t*JM-KM(n,i))<n.r+.51}function QM(n,e){let t=n.steerUntil>n.at?n.stick:0;n.spin+=(t*1.62-n.spin)*(1-Math.exp(-e*11)),n.lane=Nt(n.lane+n.spin*e,-1,1)}function t1(n,e,t){let i=t/1e3;if(QM(n,i),n.at+=t,n.started==null)return;let s=n.at>=n.gasUntil,r=n.until>n.at?2.65:n.brakeUntil>n.at?3.35:e.slow?s?3.65:6.6:s?5.3:n.boost>n.at?13.45:11.35,o=r>n.speed?(s?2.25:6.4)+ka(n.m)*6:n.until>n.at?20:n.brakeUntil>n.at?11:4.3,a=n.speed+Nt(r-n.speed,-o*i,o*i);n.m+=i*(a+n.speed)*.5,n.speed=a,n.runMs+=t}var Ur,JM,$m,Za,Jm,Km,Qm,n1=Z(()=>{Xf();Pn();Ur=n=>420/(n.course||Qi).length,JM=4.35,$m=.32,Za=n=>n.course||Qi,Jm=(n,e)=>Ur(n)*(e+1)-(e===Za(n).length-1?15:0),Km=3e3,Qm=[{d:38,kind:"crate",x:0,r:.82},{d:113,kind:"ball",x:0,r:1.03,range:4.72,period:8.8},{d:141,kind:"crate",x:2.7,r:.82},{d:194,kind:"parcel",x:0,r:1.23,range:4.38,period:7.6},{d:222,kind:"ball",x:0,r:1.08,range:4.65,period:6.6},{d:277,kind:"ball",x:0,r:1.1,range:4.58,period:6.2},{d:305,kind:"parcel",x:0,r:1.23,range:4.35,period:7},{d:362,kind:"crate",x:-2.9,r:.82},{d:384,kind:"ball",x:0,r:1.14,range:4.7,period:5.9}]});function i1(n,e){if(!["bake","sled","wire"].includes(n.kind))return;let t=e>>>0,i=s=>(t=Math.imul(t,1664525)+1013904223>>>0,Math.floor(t*s/4294967296));if(n.trial=!0,n.misses=0,n.kind==="bake")n.targets=Array.from({length:3},(s,r)=>[(i(2)?1:-1)*(1+i(3)),(i(2)?1:-1)*(1+r%2)]);else if(n.kind==="sled")n.course=Array.from({length:5},()=>i(2)?1:-1),n.course[1]=-n.course[0];else{let s=i(2),r=1-s;n.pattern=[[s,"pine"],[r,"cone"],[s,"left"],[r,"right"],[s,"snow"]],i(2)&&(n.pattern=[n.pattern[1],n.pattern[0],n.pattern[3],n.pattern[2],n.pattern[4]])}}function $a(n,e){let t=3200-n.count*420,i=Math.min(.245,.161-.025*n.count+.023*n.misses+.018*(n.paired||0)),s=e%t/t;return{bar:s,hit:Math.abs(s-.5)<=i,radius:i,cycle:Math.floor(e/t)}}function du(n){let e=n.slalom&&n.count%2?.565:[.54,.43,.62,.48,.57][n.count],t=Math.min(.25,.17-n.count*.016+Math.min(3,n.crashes)*.025);return[e-t,e+t]}function pu(n){return n.pattern?.find(([e,t])=>!n.path.some(i=>i.seat===e&&i.hook===t))}function r1(n){if(n.slalom)return Math.max(1,3-n.crashes);let e=n.misses+(n.crashes||0);return e===0?3:e<4?2:1}var s1,o1=Z(()=>{s1=(n,e)=>{let[t,i]=du(n);return e>=t&&e<=i}});var l1={};Ht(l1,{festival:()=>et,newFestival:()=>ut,newTown:()=>Qe,openShop:()=>Ja,version:()=>t3,yard:()=>ze});import{randomBytes as e3}from"node:crypto";function Ja(n,e){let t=mu(n),i={...t,eyes:e,opened:!0,stamp:"\u6E29\u6696",sign:e.includes(2)?"\u661F\u7CD6\u59DC\u997C":e.includes(1)?"\u7728\u773C\u59DC\u997C":"\u5706\u5706\u59DC\u997C",v:t.v+1},s=n.last.map(r=>r?.id===t.id?{...r,v:i.v}:r);return{...n,version:n.version+1,last:s,items:n.items.map(r=>r===t?i:r)}}function fn(n,e,t,i,s){let r=n.festival,o=e.kind,a=!Ta(r,o);r.completed&&!r.completed.includes(o)&&(r.completed=[...r.completed,o]),a&&(r.stamps.push(o),r.stamps.length>=2&&r.unlocks.push({type:r.stamps.length===2?"post":"tower",round:e.id}));let c={id:i,round:e.id,kind:o,first:a,delta:t?-1:1};if(e.trial&&!t&&(c.stars=e.wide&&e.outdoor?1:r1(e)),e.outdoor&&!t&&(c.chain=e.best),o==="bake")c.eyes=e.eyes.map((l,f)=>l??f),!t&&e.perfect!=null&&(c.perfect=e.perfect),c.flour=!t&&e.flour,n.town=Ja(n.town,c.eyes);else if(o==="cocoa"||o==="stage"){let l=mu(n.town,o),f=o==="cocoa"?{cups:c.cups=e.order.slice()}:{score:c.score=e.count?[e.first,e.beats.length===2?e.beats:[1,3]]:[e.beats.length===2?e.beats:[0,2],[1,3]]},u={...l,...f,opened:!0,stamp:ii[o].stamp,v:l.v+1},d=n.town;n.town={...d,version:d.version+1,items:d.items.map(h=>h===l?u:h),last:d.last.map(h=>h?.id===l.id?{...h,v:u.v}:h)}}else o==="wire"?(r.route=t?[{seat:0,hook:"pine"},{seat:1,hook:"cone"},...s===1?[{seat:0,hook:"left"},{seat:0,hook:"snow"},{seat:1,hook:"right"}]:[]]:e.path,t&&s===2&&r.route.push({seat:1,hook:"band"}),c.route=r.route):(c.crashes=e.crashes,!t&&e.slalom&&(c.runMs=(e.runMs||0)+Km*e.crashes,c.best=e.best||0));r.balance+=c.delta,r.ledger.push({...c,balance:r.balance}),delete r.rounds[o]}function Nr(n){return{at:n,started:null,rollAt:[[],[]],lane:0,spin:0,stick:0,steerUntil:0,dist:0,speed:0,gasUntil:0,lastPush:0,hold:null,beats:[null,null],braked:!1}}function et(n,e,t){let i=null,s=null,r=Nr(0),o=new Set;function a(C){o.add(C),o.size>256&&o.delete(o.values().next().value)}let c=()=>n.data.festival,l=()=>i&&c().rounds[i.kind],f=C=>l().elapsed+Math.max(0,C-r.at),u=C=>Math.floor((C-r.at)/km(l().wide))%4,d=C=>i?.street&&Dr(i.kind)?{elapsed:Math.max(0,C-r.at)}:i?.kind==="stage"?{pulse:u(C)}:i?.kind==="bake"?{...l().dots&&{glaze:Math.max(0,C-r.at)},elapsed:l().count===3?l().elapsed:f(C),...l().trial?{beats:r.beats,tempo:$a(l(),f(C))}:{},hold:r.hold!==null?C-r.hold:0}:i?.kind==="sled"?i.street?T(l()):{dist:r.dist,speed:r.speed,braked:r.braked}:null;function h(){let{serial:C,stamps:v,balance:S,rounds:I,route:k,sparks:U,unlocks:N,ledger:z}=c();return{festival:{...c().fair?{fair:c().fair,completed:c().completed}:{},serial:C,stamps:v,balance:S,rounds:I,route:k,sparks:U,unlocks:N,book:z.length,ledger:z.slice(-24),active:i,offer:s}}}function p(C,v,S){C.send({type:"festival",ack:v?.id,error:S})}function m(C){if(!i)return;let v=d(C);if(v){for(let S of n.peers)S?.send({type:"festival",key:i.key,animation:v});r.lastPush=C}}function g(C,v){t(n,{peer:C,id:v.id})}function _(){let C=c();return{...n.data,revision:n.data.revision+1,festival:{...C,rounds:{...C.rounds},stamps:C.stamps.slice(),unlocks:C.unlocks.slice(),ledger:C.ledger.slice(),sparks:C.sparks.slice()}}}function y(C,v,S){let I=C.festival;if(S&&(I.receipts=I.receipts.slice(-127).concat(v.seat+S.id)),e(n,C))return!0;if(v)p(v,S,"\u6CA1\u6709\u4FDD\u5B58\u6210\u529F\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21");else{i=s=null,t(n);for(let k of n.peers)k&&p(k,null,"\u4FDD\u5B58\u5931\u8D25\uFF0C\u5DF2\u505C\u5728\u4E0A\u4E00\u4E2A\u68C0\u67E5\u70B9\uFF0C\u8BF7\u91CD\u65B0\u9080\u8BF7")}return!1}function x(C,v,S,I){if(!y(C,v,S))return;let k=l();k?k.kind==="bake"&&(k.dots||(r.at=I),!Ea(k)||i.street&&!ja(k)?(r.hold=null,r.beats=[null,null]):r.hold===null&&!k.trial&&(r.hold=I)):i=s=null,t(n,S?{peer:v,id:S.id}:void 0),m(I)}function w(C){return{...C,bank:r.lane,metres:r.m,runMs:r.runMs,lastHit:r.lastHit}}function T(C){return{step:C.count,metres:r.m,dist:r.m/Ur(C)-C.count,speed:r.speed,braked:r.brakeUntil>r.at,lane:r.lane,spin:r.spin,runMs:r.runMs,boost:r.boost>r.at,running:r.started!=null}}function b(C){if(r.started==null&&r.at>=r.steerUntil&&Math.abs(r.spin)<.002){r.at=C;return}for(;r.at<C&&i;){let v=l();if(t1(r,v,Math.min(16,C-r.at)),r.started==null)continue;let S=v.lastFlag!==v.count&&r.m>=Jm(v,v.count),I=v.trial&&Qm.find(z=>z.d!==r.lastHit&&e1(z,r.m,r.lane,r.runMs)),k=r.m>=420;if(!S&&!I&&!k)continue;let U=_(),N=U.festival.rounds.sled=w(v);I||S&&r.lane*Za(v)[v.count]<$m?(N.reason=I?I.kind:"gate",I&&(N.lastHit=r.lastHit=I.d),N.crashes++,N.streak=0,r.boost=0,r.until=r.at+880):S&&(N.streak=(v.streak||0)+1,N.best=Math.max(N.streak,N.best||0),r.boost=r.at+1350),S&&(N.lastFlag=v.count,N.count<Za(v).length-1&&N.count++),k&&(fn(U,N,!1,r.driveId),U.players=U.players.map((z,B)=>({...z,pose:{x:-46+(B?1:-1)*1.21,z:-13.1,place:5,face:Math.PI}}))),x(U,null,null,r.at)}i&&C-r.lastPush>=40&&m(C)}function M(C){if(i?.street&&i.kind==="sled"){let v=_();if(v.festival.rounds.sled=w(l()),!e(n,v))for(let S of n.peers)S&&p(S,null,"\u672A\u80FD\u4FDD\u5B58\u4F4D\u7F6E\uFF0C\u5C06\u4ECE\u4E0A\u4E00\u65D7\u95E8\u7EE7\u7EED")}if(i?.kind==="bake"&&l().count<3){let v=_();if(v.festival.rounds.bake={...l(),elapsed:f(C)},!e(n,v))for(let S of n.peers)S&&p(S,null,"\u8BA1\u65F6\u672A\u4FDD\u5B58\uFF0C\u5DF2\u4FDD\u7559\u4E0A\u4E00\u5757\u59DC\u997C")}i=s=null}function E(C){if(!i)return;let v=l();if(i.street&&Dr(v.kind)){if(v.chord!=null&&v.trial&&!v.wide&&C-r.chordAt>590){let S=_();return S.festival.rounds.stage={...v,chord:null,miss:!0,combo:0,misses:v.misses+1},x(S,null,null,C)}(v.kind==="stage"||v.sugar!=null)&&C-r.lastPush>=72&&m(C)}else v.kind==="stage"&&C-r.lastPush>=100&&m(C);if(i.street&&v.kind==="bake"&&v.count===3&&v.eyes.every(S=>S!=null)){if(v.dots&&Math.min(...v.dots)<3){C-r.lastPush>=50&&m(C);return}if(C-r.at>=(v.dots?900:1620)){let S=_();return fn(S,v,!1,v.lastIcing),x(S,null,null,C)}return}if(v.kind==="bake"&&v.count<3){if(r.hold!==null&&C-r.hold>=500){let S=_(),I=f(r.hold+500);return r.rollAt=[[],[]],S.festival.rounds.bake={...v,count:v.count+1,axis:[0,0],...i.street&&{roll:[0,0],paired:0},elapsed:I,flour:v.count===2&&I<=45e3},x(S,null,null,C)}if(v.trial&&r.hold===null&&r.beats.some(S=>S!==null&&S!==$a(v,f(C)).cycle)){let S=_();return S.festival.rounds.bake={...v,elapsed:f(C),misses:v.misses+1},r.beats=[null,null],x(S,null,null,C)}C-r.lastPush>=(v.trial||r.hold?50:250)&&m(C)}else if(v.kind==="sled"){if(i.street)return b(C);if(v.crashed)return;if(!(r.speed>0||r.gasUntil>r.at)){r.at=C;return}for(;r.at<C;){let I=Math.min(25,C-r.at),k=I/1e3,U=v.slow?.23:.55;r.speed=Math.max(0,Math.min(U,r.speed+(r.at<r.gasUntil?.68:-.54)*k)),r.dist+=r.speed*k,r.at+=I;let N=v.trial&&!r.braked&&r.dist>du(v)[1];if(N||r.dist>=1){let z=_(),B=z.festival.rounds.sled={...v,turn:0,sign:!1},H=(v.course||Qi)[v.count];return!N&&v.turn===H?++B.count===(v.course||Qi).length?fn(z,B,!1,r.driveId):v.trial&&(B.switcher=1-v.switcher):(B.crashed=!0,B.crashes++,v.trial&&(B.reason=N?"brake":"turn")),r=Nr(C),x(z,null,null,C)}if(!r.speed){r.at=C;break}}(C-r.lastPush>=60||!r.speed)&&m(C)}}let R=()=>!!i;function A(C,v,S){let I=C.seat,k=W=>p(C,v,W);if(!me(v.id))return k("\u8BF7\u91CD\u65B0\u9009\u62E9");E(S);let U=c(),N=v.op,z=l();if(o.has(I+v.id)||U.receipts.includes(I+v.id)||U.ledger.some(W=>W.id===v.id||W.round===v.round&&v.round!=null))return g(C,v);if(n.data.notes.length!==6)return k("\u8BF7\u5148\u594F\u5B8C\u516D\u97F3");if(N==="windup"&&U.fair){let W=U.fair.roof;(z?.kind==="cocoa"&&i.street&&z.id===v.round&&z.count===v.step&&z.count%2===I&&z.cup!=null&&z.level==null||!z&&W&&W.turn===I&&v.serialGame===W.serial&&v.revision===W.revision)&&n.pair&&v.pair===n.pair&&n.peers[1-I]?.send({type:"festival",windup:{kind:z?"cocoa":"roof",id:z?.id??W.serial,step:z?.count??W.revision,on:v.on===!0}});return}if(U.fair&&["play","tile","jump","baton","shelter","pace"].includes(N)){if(z)return k("\u5148\u6682\u505C\u6311\u6218\u518D\u6765\u96C6\u5E02");let W=_(),ee=W.festival.fair=structuredClone(U.fair),P=Wm(ee,I,v,S,!!n.pair);if(P)return k(P);y(W,C,v)&&g(C,v);return}if(!n.pair||v.pair!==n.pair)return k("\u7B49\u540C\u4F34\u56DE\u6765\u540E\u91CD\u65B0\u9080\u8BF7");if(v.key!==(i?.key??null)||v.round!==(z?.id??null))return k("\u8FD9\u4E00\u8F6E\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u770B\u6700\u65B0\u8F66\u7968");let B=()=>n.yard.view().drafts.some(Boolean),H=W=>mu(n.data.town,br(W));if(N==="pause"&&z){let W=_();return i.street&&z.kind==="sled"&&(W.festival.rounds.sled=w(z)),z.kind==="bake"&&z.count<3&&(W.festival.rounds.bake={...z,elapsed:f(S)}),y(W,C,v)?(i=s=null,g(C,v)):void 0}if(N==="cancel"||N==="yes"){if(!s||s.id!==v.offer)return k("\u8FD9\u4EFD\u9080\u8BF7\u5DF2\u7ECF\u64A4\u56DE");if(N==="cancel")return s=null,a(I+v.id),g(C,v);if(s.from===I)return k("\u8BF7\u7B49\u540C\u4F34\u786E\u8BA4");let{kind:W,action:ee,option:P}=s,F=_(),V=F.festival;if(ee==="start"){if(B())return k("\u8BF7\u5148\u653E\u4E0B\u6728\u7BB1\u91CC\u7684\u7269\u4EF6");if(br(W)&&(!H(W)||s.shop!==H(W).v))return s=null,t(n),k("\u5E97\u5740\u6709\u53D8\uFF0C\u8BF7\u91CD\u65B0\u9080\u8BF7");let O=!V.rounds[W],$=V.rounds[W]??=z0(W,++V.serial);if(O&&s.trial&&i1($,S+$.id*1729),!O&&$.trial&&s.relax&&(V.rounds[W]={...$,trial:!1,pattern:void 0,dots:void 0}),W==="wire"&&U.fair){let G=!!ci(F.town.items).lamp,q=V.rounds.wire=structuredClone(V.rounds.wire);q.band=G,!G&&q.path.some(X=>X.hook==="band")&&(q.path=q.path.filter(X=>X.hook!=="band"),q.plug=[!1,!1]),G||(q.tips=q.tips.map(X=>X==="band"?"root":X))}if(s.street){let G=V.rounds[W]=structuredClone(V.rounds[W]);if(Dr(W)&&(cu(G),W==="stage"&&(G.chord=null),O&&(G.trial=!!s.trial)),W==="bake"&&(G.roll??=[0,0]),W==="sled"&&(G.slalom=!0,G.runMs??=0,G.metres??=G.count*Ur(G),G.crashed=!1,delete G.stop),O&&G.course){let q=G.course;for(let X=2;X<q.length;X++)q[X]===q[X-1]&&q[X]===q[X-2]&&(q[X]*=-1)}Ym(F,G)}if(!y(F,C,v))return;if(r=Nr(S),r.lane=$.bank||0,i={kind:W,key:a1(),...s.street&&{street:!0}},s=null,W==="sled"&&i.street){let G=V.rounds.sled;Object.assign(r,{m:G.metres,runMs:G.runMs,lastHit:G.lastHit})}W==="bake"&&!V.rounds[W].trial&&(!i.street||ja(V.rounds[W]))&&Ea($)&&(r.hold=S),g(C,v),m(S);return}if(ee==="swap"){if(V.rounds.sled={...i.street?w(z):z,switcher:1-z.switcher,turn:0,sign:!1,crashed:!1},!y(F,C,v))return;i.street?(r.gasUntil=r.steerUntil=S,r.stick=0):r=Nr(S),s=null,g(C,v),m(S);return}return V.balance<1?k("\u5171\u4EAB\u5361\u5DF2\u7ECF\u7528\u5B8C\u4E86"):(ee==="fire"?(V.sparks.push(P),V.ledger.push({kind:"fire",id:v.id,delta:-1,option:P,balance:--V.balance})):fn(F,z,!0,v.id,P),x(F,C,v,S))}if(["start","pass","swap","fire"].includes(N)){if(s)return k("\u5148\u7B54\u590D\u5F53\u524D\u63D0\u8BAE");if(v.serial!==U.serial||v.book!==U.ledger.length)return k("\u8F66\u7968\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u9080\u8BF7");if(N==="start"){if(z||typeof v.kind!="string"||!Object.hasOwn(ii,v.kind))return k("\u5148\u56DE\u9547\uFF0C\u518D\u6311\u9009\u4E00\u9879");if(ii[v.kind].fair&&!U.fair)return k("\u8FD9\u5F20\u8F66\u7968\u6CA1\u6709\u6B64\u9879\u76EE");if(br(v.kind)&&!H(v.kind))return k("\u5148\u4ECE\u6728\u7BB1\u91CC\u653E\u597D"+{bake:"\u59DC\u997C\u5E97",cocoa:"\u53EF\u53EF\u4EAD",stage:"\u4E50\u53F0"}[v.kind]);if(B())return k("\u8BF7\u5148\u653E\u4E0B\u6728\u7BB1\u91CC\u7684\u7269\u4EF6")}else if(N==="swap"){if(z?.kind!=="sled")return k("\u53EA\u6709\u9001\u978B\u80FD\u6362\u624B")}else{if(U.balance<1)return k("\u8FD8\u6CA1\u6709 PASS\uFF0C\u53EF\u4EE5\u514D\u8D39\u7528\u8F85\u52A9");if(N==="pass"&&(!z||z.kind==="wire"&&!(zr(L0,v.option)||z.band&&v.option===2)))return k("\u8BF7\u9009\u5B9A\u9879\u76EE\u548C\u7EBF\u8DEF");if(N==="fire"&&n.decor&&U.sparks.includes(v.option))return k("\u70DF\u82B1\u79C0\u5DF2\u6709\u8FD9\u79CD\u56FE\u6848");if(N==="fire"&&(z||U.stamps.length!==3||!zr(k0,v.option)))return k("\u96C6\u9F50\u4E09\u5370\u518D\u6311\u70DF\u82B1")}a(I+v.id);let W=n.decor&&N==="start"&&(!U.rounds[v.kind]||U.rounds[v.kind].trial)&&(!Dr(v.kind)||v.street===!0)&&hu.includes(v.kind)&&v.trial===!0,ee=n.decor&&N==="start"&&hu.includes(v.kind)&&v.street===!0;return s={id:a1(),from:I,action:N,...ee&&{street:!0},...W?{trial:!0}:N==="start"&&U.rounds[v.kind]?.trial?{relax:!0}:{},kind:z?.kind??(N==="fire"?"fire":v.kind),option:N==="fire"||N==="pass"&&z?.kind==="wire"?v.option:void 0,shop:br(v.kind)?H(v.kind)?.v:void 0},g(C,v)}if(!z)return k("\u8BF7\u4E24\u4EBA\u4E00\u8D77\u5F00\u59CB");let Y=v.step===z.count||i.street&&z.kind==="sled"&&v.step===z.count-1&&r.m-z.count*Ur(z)<6;if(i.street&&z.kind==="sled"&&N==="steer"){if(z.crashed||!Y)return;if(I!==z.switcher||![-1,0,1].includes(v.value))return k("\u8BF7\u540C\u4F34\u638C\u8235");a(I+v.id),r.steerUntil=S+380,r.stick=v.value,m(S);return}if(z.kind==="sled"&&["go","coast","brake"].includes(N)){if(!Y||z.crashed)return;if(I===z.switcher)return k("\u8BF7\u6838\u5BF9\u5206\u5DE5");if(a(I+v.id),N==="go")i.street&&(r.started??=S),r.gasUntil=S+(i.street?420:950),r.driveId=v.id;else{if(i.street&&N==="brake"){r.brakeUntil=S+940,m(S);return}r.gasUntil=S,N==="brake"&&(z.trial&&s1(z,r.dist)&&(r.braked=!0),r.speed=0)}m(S);return}let K=_(),L=K.festival.rounds[z.kind]=structuredClone(z);if(z.kind==="cocoa"||z.kind==="stage"){if(v.step!==L.count)return k("\u5DF2\u7ECF\u6362\u5230\u4E0B\u4E00\u6B65");if(s)return k("\u5148\u56DE\u5E94\u8FD9\u4EFD\u63D0\u8BAE");if(i.street){let W=fu(L,I,v,r,S,()=>fn(K,L,!1,v.id));return W?k(W):x(K,C,v,S)}if(z.outdoor)return k("\u8BF7\u4ECE\u65B0\u7248\u5C0F\u9547\u7EE7\u7EED");if(z.kind==="cocoa")if(N==="rotate"&&!L.count&&L.cup===null&&I===0)L.order.push(L.order.shift());else if(N==="cup"&&I===0&&zr(nu,v.value))L.cup=v.value===L.order[L.count]?v.value:null,L.miss=L.cup===null;else if(N==="sweet"&&I===1&&L.cup!==null&&zr(nu,v.value))L.miss=v.value!==L.cup,L.miss||(L.cups.push(L.cup),L.cup=null,++L.count===3&&fn(K,L,!1,v.id));else return k("\u7532\u5EA7\u5148\u6392\u676F\uFF0C\u4E59\u5EA7\u518D\u63A5\u7CD6");else if(N==="wide")L.wide=!0,L.miss=!1;else if(N==="beat"&&[0,1,2,3].includes(v.value))if(I===L.count&&L.beats.length<2){if(L.beats.includes(v.value))return k("\u6362\u4E00\u4E2A\u62CD\u5B50");L.beats.push(v.value),L.beats.sort((W,ee)=>W-ee)}else if(I!==L.count&&L.beats.length===2)L.miss=L.beats[L.echo.length]!==v.value||!L.wide&&u(S)!==v.value,L.miss||(L.echo.push(v.value),L.echo.length===2&&(L.count===1?fn(K,L,!1,v.id):Object.assign(L,{count:1,first:L.beats,beats:[],echo:[]})));else return k("\u5148\u770B\u672C\u6BB5\u5206\u5DE5");else return k("\u9009\u4E00\u4E2A\u62CD\u5B50")}else if(z.kind==="bake"){if(v.step!==L.count)return k("\u5DF2\u6362\u5230\u4E0B\u4E00\u5757");if(L.count===3){if(i.street&&N==="squeeze"&&L.dots){let W=jm(L,S-r.at);return L.dots[I]!==W.index||v.cookie!==W.index?void 0:(W.hit?(L.dots[I]++,L.lastIcing=v.id,L.dots[0]===L.dots[1]&&(r.at=S)):(L.spills=(L.spills||0)+1,L.misses++,p(C,v,"\u7B49\u88F1\u82B1\u5634\u5BF9\u51C6\u91D1\u5708\uFF0C\u518D\u6324\u4E00\u4E0B")),x(K,C,v,S))}if(N!=="eye"||!zr(P0,v.option))return k("\u9009\u4E00\u53EA\u7CD6\u971C\u773C\u775B");if(i.street&&L.eyes[I]!=null)return;L.eyes[I]=v.option,L.eyes.every(W=>W!==null)&&(i.street?(L.lastIcing=v.id,L.trial&&(L.dots=[0,0],r.at=S)):fn(K,L,!1,v.id))}else{if(L.elapsed=f(S),i.street&&N==="roll"){if(L.roll[I]>=2)return k("\u9762\u56E2\u64C0\u597D\u4E86\uFF0C\u7B49\u540C\u4F34\u64C0\u597D\u53E6\u4E00\u8FB9");let ee=L.roll[I]++;return r.rollAt[I][ee]=S,S-r.rollAt[1-I][ee]<=400&&(L.paired=(L.paired||0)+1,L.perfect=(L.perfect||0)+1),x(K,C,v,S)}if(i.street&&!ja(z))return k("\u4E24\u4EBA\u5148\u5404\u64C0\u4E24\u4E0B");if(z.trial&&N==="press"){if(!Ea(z))return k("\u5148\u628A\u4E24\u6839\u628A\u624B\u5BF9\u51C6\u91D1\u661F");if(r.hold!==null)return;let ee=$a(z,L.elapsed);if(r.beats[I]===ee.cycle)return;if(a(I+v.id),ee.hit){r.beats[I]=ee.cycle,r.beats.every(P=>P===ee.cycle)&&(r.hold=S),m(S);return}return r.beats=[null,null],L.misses++,p(C,v,"\u504F\u4E86\u4E00\u70B9\uFF0C\u518D\u7B49\u4E0B\u4E00\u5708\u91D1\u5149"),x(K,C,v,S)}if(z.trial&&(v.snap||r.hold!==null))return k("\u6311\u6218\u6A21\u5F0F\u8BF7\u624B\u52A8\u5BF9\u4F4D");if(N!=="aim"||!Number.isInteger(v.value)||Math.abs(v.value)>(I?2:3))return k("\u8BF7\u79FB\u52A8\u81EA\u5DF1\u7684\u628A\u624B");let W=(L.targets||zf)[L.count][I];L.axis[I]=v.snap===!0||!z.trial&&L.elapsed>=45e3&&Math.abs(v.value-W)<=1?W:v.value}}else if(z.kind==="sled"){if(v.step!==L.count)return k("\u5DF2\u5230\u4E0B\u4E00\u4E2A\u5F2F\u9053");if(N==="retry"&&L.crashed){if(i.street&&S-r.at<900)return k("\u6276\u7A33\u96EA\u6A47\u518D\u51FA\u53D1");L.crashed=!1,L.turn=0,L.sign=!1,i.street&&(delete L.stop,delete L.reason)}else if(N==="slow"&&(!i.street||I!==L.switcher))L.slow=!L.slow;else if(N==="sign")L.sign=!0;else if(!i.street&&N==="turn"&&I===L.switcher&&[-1,1].includes(v.value)&&!L.crashed)L.turn=v.value;else return k(L.crashed?"\u8BF7\u91CD\u8BD5\u8FD9\u4E00\u6BB5":"\u8BF7\u6838\u5BF9\u5206\u5DE5")}else{let W=D0(L),ee=Nf(L,I);if(i.street&&["hang","plug"].includes(N)){if(!qm(n.data.players[I].pose,v.hook))return k("\u518D\u8D70\u8FD1\u4E00\u4E9B\uFF0C\u4F38\u624B\u624D\u80FD\u591F\u5230");L.tips[I]=v.hook}let P=L.tips[I];if((i.street||L.trial)&&N==="assist")return k("\u6309\u706F\u8C31\u63A5\u529B\uFF0C\u6216\u6682\u505C\u540E\u9009\u60A0\u95F2\u6A21\u5F0F");if(N==="undo"){if(L.trial&&L.path.at(-1)?.seat!==I)return k("\u8BF7\u6700\u540E\u6302\u706F\u7684\u4EBA\u5148\u64A4\u94A9");if(!ee.length)return k("\u8FD8\u6CA1\u6709\u6302\u70B9");L.path.splice(L.path.findLastIndex(F=>F.seat===I),1),L.tips[I]=ee.at(-2)||"root",L.plug[I]=!1}else if(N==="slack")L.cord[I]=Math.min(60,L.cord[I]+12);else if(N==="walk"){if(!W.includes(v.hook)&&v.hook!=="join")return k("\u8BF7\u9009\u4EAE\u8D77\u7684\u6302\u94A9");L.tips[I]=v.hook,L.plug[I]=!1}else if(N==="assist"){let F=W.find(V=>!L.path.some(O=>O.hook===V));if(!ee.length&&!F)return k("\u8BF7\u540C\u4F34\u5148\u7559\u51FA\u4E00\u4E2A\u6302\u94A9");ee.length||L.path.push({seat:I,hook:F}),L.cord[I]=60,L.tips[I]="join"}else if(N==="hang"||N==="plug"){if(v.hook!==P||U0(L,I,P,i.street?Ya:void 0))return k("\u5148\u677E\u7EBF\uFF0C\u518D\u8BD5\u4E00\u6B21");if(N==="hang"){if(!W.includes(P)||L.path.some(F=>F.hook===P))return k("\u8FD9\u91CC\u5DF2\u7ECF\u6302\u597D\u4E86\uFF0C\u6362\u4E2A\u6302\u94A9\u5427");if(ee.length===W.length-1)return k("\u7ED9\u540C\u4F34\u7559\u4E00\u4E2A\u6302\u94A9");if(L.trial){let F=pu(L);if(!F||F[0]!==I||F[1]!==P)return L.misses++,p(C,v,"\u63A5\u9519\u4E86\uFF0C\u6309\u706F\u8C31\u91CD\u65B0\u627E\u6302\u70B9"),x(K,C,v,S)}L.path.push({seat:I,hook:P})}else{if(L.trial&&pu(L))return k("\u70B9\u4EAE\u4E94\u4E2A\u6302\u70B9\u518D\u63A5\u5408");if(!ee.length||P!=="join")return k("\u5148\u6302\u4E00\u5904\uFF0C\u518D\u5230\u6811\u524D\u63A5\u5408");L.plug[I]=!0,L.plug.every(Boolean)&&fn(K,L,!1,v.id)}}else return k("\u9009\u597D\u6302\u70B9\u518D\u7275\u7EBF")}N==="retry"&&(r=Nr(S)),x(K,C,v,S)}return{view:h,leave:M,tick:E,act:A,locks:R,hasOffer:()=>!!s}}var t3,Qe,ut,a1,zr,mu,Fr=Z(()=>{vt();Ha();Lr();Bm();qa();Xm();Zm();n1();o1();Pn();Ha();t3=3,Qe=()=>tu(!1),ut=()=>({serial:0,stamps:[],balance:0,ledger:[],rounds:{},route:[],sparks:[],unlocks:[],receipts:[]}),a1=()=>e3(16).toString("hex"),zr=(n,e)=>Number.isInteger(e)&&e>=0&&e<n.length,mu=(n,e="shop")=>n.items.find(t=>t.kind===e&&!t.packed)});function os(n){let e=Un(n);if(!e)return null;let t=n.filter(i=>["den","bench"].includes(i.kind)&&n3(e,i));for(let i of t){if(i.kind!=="bench")continue;let s=t.find(o=>o.kind==="den"&&i3(i,o));if(!s)continue;let r=cn(i,0,1.65);if(Ye(n,i.id,0)&&Ye(n,i.id,1)&&!kr(n,[["seat",r.x,r.z]]).missing.length)return[e.id,s.id,i.id]}return null}function u1(n,e,t){let i=[{id:"station",name:"\u7AD9\u53F0\u90AE\u7B52",hint:"\u4E00\u679A\u8F66\u7968",place:10}];t.pot!==null&&i.push({id:"snow",name:"\u7EA2\u9505\u96EA\u4EBA",hint:"\u4E00\u53E3\u5012\u6263\u7684\u9505",place:17}),si(e,"sled")&&i.push({id:"ice",name:"\u51B0\u6E56\u5CB8\u8FB9",hint:"\u4E00\u53CC\u51B0\u5200",place:11}),e.stamps.includes("wire")&&i.push({id:"tree",name:"\u5E7F\u573A\u706F\u4E32",hint:"\u4E00\u622A\u677E\u679D",place:17});for(let s of n.items)if(!s.packed){let r={stage:"\u4E00\u5BF9\u9F13\u69CC",cocoa:"\u4E00\u6735\u68C9\u82B1\u7CD6",hearth:"\u4E00\u7C92\u706B\u661F",lounger:"\u4E00\u6761\u8F6F\u6BEF",wreath:"\u4E00\u7247\u51AC\u9752",fox:"\u4E00\u53EA\u5C16\u8033\u6735",bench:"\u4E00\u679A\u732B\u722A",den:"\u4E00\u64AE\u6A58\u6BDB",shop:"\u4E00\u5757\u59DC\u997C",lamp:"\u4E00\u70B9\u6696\u5149",fir:"\u4E00\u7247\u677E\u9488",cabin:"\u4E00\u6247\u5C0F\u7A97",stand:"\u4E00\u676F\u70ED\u996E",gifts:"\u4E00\u4E2A\u7EF3\u7ED3"}[s.kind];i.push({id:s.id,name:s.sign+" \xB7 "+s.x+" / "+s.z,hint:r,x:s.x,z:s.z,v:s.v})}return i}function fi(n){let e=[],t=[0,0];for(let[i,s,r,o]of n)!o&&e[i]&&(t[i]+=Math.hypot(s-e[i][0],r-e[i][1])),e[i]=[s,r];return t}var c1,f1,Un,n3,i3,Or=Z(()=>{Pn();li();Se();c1=["\u606D\u559C\uFF0C\u4F60\u88AB\u9009\u4E3A\u9505\u76D6\u9547\u957F\u7684\u7B2C\u4E00\u4EFB\u79D8\u4E66\u3002","\u6905\u5B50\u6446\u5F97\u4E0D\u9519\u3002\u672C\u732B\u6279\u51C6\u4F60\u660E\u5E74\u7EE7\u7EED\u6446\u3002","\u90A3\u4E24\u9053\u6B6A\u6B6A\u7684\u51B0\u75D5\uFF0C\u6211\u4E00\u773C\u5C31\u8BA4\u51FA\u6765\u4E86\u3002"],f1=24,Un=n=>n.find(e=>e.kind==="shop"&&e.opened&&!e.packed),n3=(n,e)=>!e.packed&&ai(Je(n))===ai(Je(e))&&Ce(e.x,e.z,Je(n))<=6,i3=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z)<=6});function d1(n){let e=24900;return ip(n).map(({seq:t,bell:i,seat:s,delay:r})=>(e+=r+(t===4?310:0),{seq:t,bell:i,seat:s,at:e}))}var gu,Br,xu,h1,yu=Z(()=>{vt();gu=[0,4e3,9e3,16e3,23e3,32e3],Br=gu.length-1,xu=n=>gu[n+1]-gu[n],h1=9e3});function r3(n,e,t,i){let s=Math.sin(n),r=Math.cos(n),o=Oe.rail+e;return[s*o-r*i,t,r*o+s*i]}function p1(n){let[e,,t]=r3(s3,-7.35,0,n?-.59:.59);return{place:10,x:e,z:t,face:Math.PI/2-.15}}function a3(n,e,t,i=.46){let s=0,r=1;for(let[o,a,c]of[[0,t.x,t.w/2+i],[1,t.h/2,t.h/2+.18],[2,t.z,t.d/2+i]]){let l=e[o]-n[o],f=a-n[o];if(Math.abs(l)<1e-8){if(Math.abs(f)>c)return!1;continue}let u=(f-c)/l,d=(f+c)/l;if(s=Math.max(s,Math.min(u,d)),r=Math.min(r,Math.max(u,d)),s>r)return!1}return!0}function l3(n,e){let t=n.kind==="bench",i=n.kind==="cocoa"||n.kind==="stage",s=o3.concat(e.filter(c=>!c.packed&&c.id!==n.id).map(c=>({...Je(c),h:be[c.kind].h}))),r=(c,l,f)=>{let{x:u,z:d}=cn(n,c,l);return[u,f,d]},o=i?r(0,1,1.85):t?r(0,0,.91):r(0,3.38,2.94),a=i?[[0,8.1,2.65],[-1.7,8.6,3.1],[1.7,8.6,3.1],[0,7,4.1],[0,5.9,2.55],[0,5,2.45]]:t?[[0,3.52,1.35],[1.2,3.2,1.59],[-1.2,3.2,1.59],[0,2.76,2.3],[0,1.85,2.15]]:[[0,12.6,3.84],[4.6,11.2,4.7],[-4.6,11.2,4.7],[0,10,7.56],[0,8,4.66],[0,6.3,3.47]];for(let[c,l]of a.entries()){let f=r(...l);if(!s.some(u=>a3(f,o,u)))return{eye:f,at:o,angle:c,fov:i?c>=4?61:39:t?c>2?51:39:c>=4?69:44}}return null}function m1(n,e){let{items:t,version:i}=n.town,{photos:s,points:r,pot:o}=n.memories,a=Un(t),c=os(t)?.[2],l=[],f=new Set,u=ci(t),d=u.cocoa||u.stage,h=[u.cocoa?.id,u.stage?.id,a?.id,"ice","snow","station"].filter(Boolean);for(let[T,b]of e.entries()){if(!b)continue;let M=s.find(R=>R.id===b);if(!M)throw Error("\u9009\u4E00\u5F20\u8FD9\u8D9F\u65C5\u7A0B\u91CC\u7684\u7167\u7247");let E=l.find(R=>R.anchor===M.anchor);if(E){E.seats.push(T),E.photos.push(b);continue}l.push({anchor:M.anchor,seats:[T],photos:[b]})}function p(T){if(["station","ice","snow"].includes(T))return{kind:T};let b=t.find(E=>E.id===T&&!E.packed);if(!b)return{reason:"packed"};if(b.kind==="bench"&&b.id!==c)return{reason:"moved-cat"};if(b.kind==="cocoa"&&l.some(E=>E.anchor===T)&&!u.seat)return{reason:"cold"};let M=l3(b,t);return M?{kind:b.kind==="bench"?"cat":b.kind,x:b.x,z:b.z,r:b.r,camera:M}:{reason:"blocked"}}for(let T of l)if(Object.assign(T,p(T.anchor)),T.kind&&f.add(T.anchor),T.camera){let b=s.find(M=>M.id===T.photos[0]).items.find(M=>M.id===T.anchor);T.moved=!!b&&(b.x!==T.x||b.z!==T.z||b.r!==T.r)}for(;l.length<2;)l.push({seats:[],photos:[]});function m(T){for(let b of h){if(f.has(b))continue;let M=p(b);if(M.kind)return f.add(b),Object.assign(T,M,{target:b})}}for(let T of l)T.kind?T.target=T.anchor:m(T);let g=T=>T.x!=null?2+T.x/40:c3(T.kind);l.sort((T,b)=>g(T)-g(b)),!d&&!f.has("ice")?l.push({kind:"ice",target:"ice",seats:[],photos:[]}):l.push(m({seats:[],photos:[]}));let _=r.map(T=>T[1]),y=r.map(T=>T[2]),x=fi(r),w=x.some(T=>T>.01)?{x:(Math.min(..._)+Math.max(..._))/2,z:(Math.min(...y)+Math.max(...y))/2,w:Math.max(..._)-Math.min(..._),d:Math.max(...y)-Math.min(...y),strokes:x}:null;return{townRevision:i,picks:[...e],shots:l,sparks:n.festival.sparks.length?[...n.festival.sparks]:[-1],rink:w,pot:o,light:n.festival.route.some(T=>T.hook==="snow")}}var _u,zn,vu,s3,Nk,o3,c3,bu=Z(()=>{Lr();Se();li();Or();Ic();Ie();_u=[-5,0,8,16,26,34,39,49,57,66,74,80,86],zn=_u.length-1,vu=n=>(_u[n+1]-_u[n])*1e3,s3=Math.asin(21.9/Oe.rail),Nk=2*Math.PI*Oe.rail;o3=[...bi.map(n=>({...n,h:n.kind==="tower"?18:8})),...Il.map(([n,e,t,i])=>({x:n,z:e,w:t,d:i,h:8})),...Ms.concat(Xo.concat(Go).map(n=>[n.x,n.z,n.h])).map(([n,e,t])=>({x:n,z:e,h:t,w:.43*t,d:.43*t})),{x:0,z:0,w:11.4,d:11.4,h:18}];c3=n=>({station:0,snow:1,ice:4})[n]??2});var Mu,ui,Ka,f3,g1,x1,y1,wu=Z(()=>{Mu=[0,3e3,7e3,12e3,15e3],ui=Mu.length-1,Ka=n=>Mu[n+1]-Mu[n],f3=Math.PI-.344,g1=n=>({place:16,x:-13.68+(n?-1:1)*.91,z:-37.61+(n?1:-1)*.326,face:f3+(n?.732:-.732)}),x1=n=>({place:5,x:n?1.27:-1.27,z:22.75,face:n?-.065:.065}),y1=n=>({place:13,x:-13.67+(n?-.75:.75),z:-36,face:0})});function Tu(n,e){if(n.memories.phase==="train")return{seat:1-e.by,name:(e.by?"\u7532":"\u4E59")+"\u5EA7"};let t=d3(n,e);return t&&(t.place!=null||Ye(n.town.items,t.id,1-e.by))?t:{id:"mailbox",name:"\u7AD9\u53F0\u90AE\u7B52",place:10}}function p3(n){return n.seat!=null||n.id==="mailbox"?{name:n.name,seat:n.seat}:{name:"\u90AE\u5DEE\u5728\u524D\u9762\u62DB\u624B\uFF0C\u8DDF\u5230\u9644\u8FD1\u518D\u62C6\u4FE1\u3002"}}function Qa(n,e){let t=n.memories;if(n.festival.stamps.length!==3||!(t.phase==="day"&&e==="night"||t.phase==="night"&&e==="train"))throw Error("\u90AE\u5C40\u65F6\u6BB5\u4E0D\u5339\u914D");return{...n,memories:{...t,phase:e}}}function el(n,e){let{letters:t,phase:i}=n.memories,s=t[e],r=t[1-e],o=s?s.skip?{status:"skip"}:s.open?{status:"read"}:{status:"sent",author:s.author,body:s.body,photo:s.photo,target:s.target,location:Tu(n,s).name}:null,a=null;if(r&&!r.skip&&i!=="day")if(r.open)a={status:"read",author:r.author,body:r.body,photo:r.photo,place:r.place};else{let c=Tu(n,r);a={status:"sealed",hint:i==="train"?"\u5EA7\u6905\u4E0A\u7684\u4FE1":c.hint||"\u4E00\u53EA\u4EE3\u6536\u7684\u90AE\u7B52",guide:r.guided||i==="train"?p3(c):void 0}}return{out:o,inbox:a,phase:i}}function _1(n,e,t){if(!h3(n))return{error:"\u96C6\u9F50\u4E24\u679A\u4E0D\u540C\u7684\u5370\u7AE0\uFF0C\u90AE\u5DEE\u5C31\u6765"};let{phase:i,letters:s,photos:r}=n.memories,o=s.slice(),a=s[e],c=s[1-e];if(t.op==="guide"||t.op==="lead"||t.op==="read"){if(i==="day"||!c||c.skip)return{error:"\u7B49\u949F\u58F0\u54CD\u8D77\u518D\u770B\u770B\u53E3\u888B"};if(c.open)return{same:!0};let l=Tu(n,c);if(t.op==="lead")return!c.guided||i!=="night"?{error:"\u8BF7\u5148\u627E\u90AE\u5DEE\u95EE\u8DEF"}:{pose:l.place!=null?Ue(e,l.place,!1,!0):Ye(n.town.items,l.id,e)};if(t.op==="guide")o[1-e]={...c,guided:!0};else{let f=n.players[e].pose,u=l.place!=null?Ue(e,l.place,!1,!0):l,d=i==="train"||Math.hypot(f.x-u.x,f.z-u.z)<=10;if(i!=="train"&&!d)return{error:"\u8FD8\u6CA1\u5230\u85CF\u4FE1\u7684\u5730\u65B9\uFF0C\u53EF\u4EE5\u8BF7\u90AE\u5DEE\u5E26\u8DEF"};o[1-e]={...c,open:!0,place:l.name}}}else{if(a?.id===t.id)return{same:!0};if(i!=="day"||a&&!a.skip)return{error:"\u4FE1\u5DF2\u7ECF\u5C01\u597D\u4E86"};if(t.op==="skip")o[e]={skip:!0,id:t.id};else if(t.op==="delegate"){let l=r.at(-1);o[e]={id:t.id,by:e,author:u3,target:Su(n).some(f=>f.id===l.anchor)?l.anchor:"station",body:"\u66FF\u4F60\u4EEC\u628A\u4ECA\u665A\u7684\u96EA\u7559\u5728\u8FD9\u91CC\u3002\u4E0B\u4E00\u7AD9\uFF0C\u4E5F\u8981\u4E00\u8D77\u770B\u5440\u3002",photo:l.id}}else{let l=Su(n).find(u=>u.id===t.target);if(!l||l.v!==t.v)return{error:"\u85CF\u4FE1\u5904\u53D8\u4E86\uFF0C\u91CD\u65B0\u9009\u4E00\u4E2A\u5730\u65B9\u5427"};let f=typeof t.body=="string"?t.body.trim().normalize("NFC"):"";if(Array.from(f).length>80||/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(f))return{error:"\u8BF7\u5199 80 \u5B57\u4EE5\u5185\u7684\u4E00\u53E5\u8BDD"};if(t.photo!=null&&!r.some(u=>u.id===t.photo))return{error:"\u8BF7\u9009\u62E9\u672C\u5C40\u7684\u7167\u7247"};if(!f&&!t.photo)return{error:"\u6311\u4E00\u5F20\u7167\u7247\uFF0C\u6216\u5199\u4E00\u53E5\u8BDD"};if(t.joke!=null&&(!Number.isInteger(t.joke)||c1[t.joke]!==f))return{error:"\u73A9\u7B11\u5DF2\u53D8\u5316\uFF0C\u8BF7\u518D\u786E\u8BA4\u4E00\u6B21"};o[e]={id:t.id,by:e,target:l.id,author:(e?"\u4E59":"\u7532")+"\u5EA7 \xB7 "+n.players[e].name,body:f,photo:t.photo??null}}}return{data:{...n,memories:{...n.memories,letters:o}}}}var u3,h3,Su,d3,tl=Z(()=>{Or();li();ji();u3="\u96EA\u677E\u9547\u90AE\u5DEE",h3=n=>n.festival.stamps.length>=2,Su=n=>u1(n.town,n.festival,n.memories),d3=(n,e)=>Su(n).find(t=>t.id===e.target)});var M1={};Ht(M1,{festival:()=>et,memories:()=>wt,newFestival:()=>ut,newMemories:()=>Mt,newTown:()=>Qe,version:()=>g3,yard:()=>ze});import{randomBytes as m3}from"node:crypto";function v1(n,e,t,i){let s=n.memories,r=n.town.items,o=e==="cocoa"?ci(r).cocoa:e==="cat"?r.find(c=>c.id===i[2]):e==="opening"?Un(r):null,a=o?r.filter(c=>!c.packed&&(i?.includes(c.id)||c.kind==="shop"||Math.hypot(o.x-c.x,o.z-c.z)<12)).map(x3):[];return{id:b1(),kind:e,anchor:o?.id||e,poses:t,looks:n.players.map(c=>c.look),items:a,...e==="snow"&&{pot:s.pot,route:n.festival.route.map(({seat:c,hook:l})=>({seat:c,hook:l}))},...e==="ice"&&{points:s.points.slice(),feet:n.players.map(({pose:{x:c,z:l,face:f}})=>({x:c,z:l,face:f}))}}}function wt(n,e,t){let i=null,s=null,r=-1,o=[null,null],a=new Set,c=()=>n.data,l=()=>c().memories;function f(){return r!==c().town.version&&(r=c().town.version,s=os(c().town.items)),s}function u(_){if(_.notes.length!==6)return _;let y=_.memories.photos,x=y.length?Un(_.town.items)&&!y.some(w=>w.kind==="opening")?"opening":null:"station";return x?{..._,memories:{..._.memories,photos:y.concat(v1(_,x,[0,1]))}}:_}function d(){if(!i)return!1;let{town:_,festival:y}=c();return!n.pair||n.festival.locks()||i.layout!==_.version||i.book!==y.ledger.length||i.pot!==l().pot||i.looks.some((x,w)=>c().players[w].look!==x)?(i=null,!1):!0}function h(_){return d(),{memories:{pot:l().pot,perch:f(),invite:i,photos:l().photos.map(({id:y,kind:x,anchor:w})=>({id:y,kind:x,anchor:w})),distance:fi(l().points)},pocket:el(c(),_)}}function p(_){i=null,o[_]=null}function m(_,y,x){if(i?.kind==="ice"&&(x||Kn(y.x,y.z)<.58)&&(i=null,t(n)),!si(c().festival,"sled")||Kn(y.x,y.z)<.58){o[_]=null;return}x&&(o[_]=null);let w=o[_],T=+y.x.toFixed(2),b=+y.z.toFixed(2),M=w?Math.hypot(T-w.x,b-w.z):1/0;if(M<.28)return;o[_]={x:T,z:b};let E=l().points;E.push([_,T,b,+(M>2.1)]),E.length>512&&E.shift(),i?.kind==="ice"&&(i=null,t(n));for(let R of n.peers)R?.send({type:"memories",point:E.at(-1)})}function g(_,y,x){let w=_.seat,T=v=>_.send({type:"memories",ack:y.id,...v}),b=v=>T({error:v});if(!me(y.id)||c().notes.length!==6)return b("\u5148\u5728\u7AD9\u53F0\u594F\u5B8C\u516D\u97F3");if(y.op==="photo"){let v=l().photos.find(S=>S.id===y.photo);return v?T({photo:v}):b("\u76F8\u518C\u91CC\u6CA1\u6709\u8FD9\u5F20\u7167\u7247")}if(y.op==="tracks")return T({points:l().points});if(["post","skip","delegate","guide","lead","read"].includes(y.op)){let v=_1(c(),w,y);if(v.error)return b(v.error);if(v.pose){let S=v.pose;return c().players[w].pose=S,n.dirty=!0,_.budget=.65,_.movedAt=x,m(w,S,!0),n.peers[1-w]?.send({type:"motion",pose:S,jump:!0}),T({arrival:S})}return!v.same&&!e(n,v.data)?b("\u90AE\u5C40\u672A\u80FD\u5B58\u6863\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21"):(y.op==="read"&&n.peers[1-w]?.send({type:"memories",pocket:el(c(),1-w)}),T({pocket:el(c(),w)}))}if(n.festival.locks())return b("\u56DE\u9547\u540E\u518D\u6765\u62CD\u7167");let M=w+y.id;if(a.has(M)||l().receipts.includes(M))return T({ok:!0});let E=v=>{let S={...c(),revision:c().revision+1,memories:{...l(),...v,receipts:l().receipts.slice(-95).concat(M)}};return e(n,S)?((v.photos||v.pot!=null&&i?.kind==="snow"||v.points&&i?.kind==="ice")&&(i=null),t(n,{peer:_,id:y.id}),!0):(b("\u6CA1\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5"),!1)};if(y.op==="pot")return![0,1,2].includes(y.choice)||y.previous!==l().pot?b("\u7EA2\u9505\u7684\u4F4D\u7F6E\u53D8\u4E86\uFF0C\u91CD\u65B0\u6311\u4E00\u8FB9\u5427"):E({pot:y.choice});if(y.op==="clear"){let v=l().points.filter(S=>S[0]!==w);if(!E({points:v}))return;o[w]=null;for(let S of n.peers)S?.send({type:"memories",points:l().points});return}if(!n.pair||n.pair!==y.pair)return b("\u7B49\u540C\u4F34\u56DE\u9547\u518D\u9080\u8BF7");if(d(),y.op==="cancel"&&i&&i.key===y.key)return i=null,t(n,{peer:_,id:y.id});if(n.yard.view().drafts.some(Boolean)||n.festival.view().festival.offer)return b("\u5148\u653E\u4E0B\u6728\u7BB1\u91CC\u7684\u4E1C\u897F\uFF0C\u7B54\u590D\u7B79\u5907\u9080\u8BF7");if(![0,1,2].includes(y.pose))return b("\u9009\u4E00\u4E2A\u5408\u5F71\u52A8\u4F5C\u5427");if(l().photos.filter(v=>v.kind!=="opening"&&v.kind!=="station").length>=f1)return b("\u76F8\u518C\u5DF2\u7ECF\u88C5\u6EE1\u4E86");if(y.op==="invite"){if(i)return b("\u5148\u56DE\u5E94\u8FD9\u5F20\u62CD\u7167\u9080\u8BF7");let v=y.kind;if(v==="cocoa"){if(!c().festival.fair||!ci(c().town.items).seat)return b("\u5728\u5F00\u5F20\u7684\u53EF\u53EF\u4EAD\u65C1\u6446\u597D\u58C1\u7089\u548C\u5EA7\u4F4D")}else if(!["cat","snow","ice"].includes(v))return b("\u9009\u4E00\u4E2A\u5730\u65B9\u5427");return v==="cat"&&!f()?b("\u628A\u732B\u7A9D\u548C\u957F\u6905\u6446\u5728\u5F00\u5F20\u7684\u59DC\u997C\u5E97\u65C1"):v==="snow"&&l().pot===null?b("\u5148\u7ED9\u96EA\u4EBA\u6234\u4E0A\u7EA2\u9505"):v==="ice"&&(!si(c().festival,"sled")||fi(l().points).some(S=>S<1.5)||!c().players.every(S=>Kn(S.pose.x,S.pose.z)>=.58))?b("\u4E24\u4EBA\u90FD\u8981\u5728\u51B0\u9762\u4E0A\uFF0C\u5404\u6ED1\u51FA\u81F3\u5C11 1.5 \u7C73"):(a.add(M),a.size>96&&a.delete(a.values().next().value),i={key:b1(),from:w,kind:v,pose:y.pose,layout:c().town.version,book:c().festival.ledger.length,pot:l().pot,looks:c().players.map(S=>S.look)},t(n,{peer:_,id:y.id}))}if(y.op!=="pose"||!i||i.key!==y.key||w===i.from)return b("\u9080\u8BF7\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u5408\u5F71");let{kind:R,pose:A}=i;if(R==="ice"&&!c().players.every(v=>Kn(v.pose.x,v.pose.z)>=.58))return b("\u4E24\u4EBA\u90FD\u56DE\u5230\u51B0\u6E56\u540E\u518D\u62CD");let C=v1(c(),R,w?[A,y.pose]:[y.pose,A],R==="cat"?f():null);E({photos:l().photos.concat(C)})}return{prepare:u,view:h,act:g,leave:p,skate:m,validInvite:d}}var g3,Mt,b1,x3,Eu=Z(()=>{vt();Ie();Lr();Pn();Or();tl();Fr();g3=4,Mt=()=>({photos:[],pot:null,phase:"day",letters:[null,null],points:[],receipts:[]}),b1=()=>m3(12).toString("hex"),x3=({id:n,kind:e,x:t,z:i,r:s,sign:r,eyes:o,cups:a,score:c})=>({id:n,kind:e,x:t,z:i,r:s,sign:r,...o&&{eyes:o},...a&&{cups:a},...c&&{score:c}})});var w1={};Ht(w1,{eve:()=>Gt,festival:()=>et,memories:()=>wt,newEve:()=>Vt,newFestival:()=>ut,newMemories:()=>Mt,newTown:()=>Qe,version:()=>_3,yard:()=>ze});import{randomBytes as y3}from"node:crypto";function Gt(n,e,t,i){let s=()=>n.data,r=()=>s().eve.step,o=()=>r()>=0&&r()<ui,a=[o(),o()],c=[!1,!1],l=[!1,!1],f=[as(),as()],u=null,d=0,h=!1;function p(T){return{eve:{step:r(),deck:[...a],held:[...c],turn:f[T],play:u,elapsed:u?i()-d:0,issue:h}}}function m(){u=null,c.fill(!1),l.fill(!1),f[0]=as(),f[1]=as()}function g(T){m(),o()||(a[T]=!1)}function _(T,b){if(!a.some(Boolean)||b.type==="eve"||b.type==="sync")return!1;let M=a[T.seat];if(b.type==="motion"||b.type==="place"||b.type==="print")return M;let E="\u5148\u4ECE\u949F\u697C\u4E0B\u6765\uFF0C\u518D\u4E00\u8D77\u73A9";return b.type==="memories"&&["photo","tracks"].includes(b.op)?!1:b.type==="yard"&&M?(T.send({type:"yard",...n.yard.view(),ack:b.id,error:E}),!0):b.type==="festival"||b.type==="memories"&&(M||["invite","pose"].includes(b.op))?(T.send({type:b.type,ack:b.id,error:E}),!0):b.type==="act"&&M?(T.send({type:"error",id:b.id,code:"paused"}),!0):!1}function y(T){let b={...s(),eve:{step:T},revision:s().revision+1};return T===ui&&(b=Qa(b,"night"),b.players=b.players.map((M,E)=>({...M,pose:x1(E)}))),e(n,b)?(h=!1,T===ui&&(m(),a.fill(!1)),!0):(h=!0,m(),t(n),!1)}function x(T,b,M){let E=T.seat,R=b.op,A=v=>T.send({type:"eve",ack:b.id,error:v}),C=()=>t(n,{peer:T,id:b.id});if(!me(b.id)||s().notes.length!==6||!["wire","bake","sled"].every(v=>Ta(s().festival,v)))return A("\u96C6\u9F50\u4E09\u679A\u4E0D\u540C\u7684\u5370\u7AE0\u518D\u6765\u949F\u697C");if(r()===ui)return A("\u661F\u661F\u5DF2\u7ECF\u4EAE\u4E86\uFF0C\u591C\u8F66\u4F1A\u7B49\u4F60");if(b.pair!==n.pair||b.turn!==f[E])return A("\u949F\u7EF3\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u786E\u8BA4");if(R==="seen"){u&&b.play===u&&b.step===r()&&M-d>=Ka(r())-350&&(l[E]=!0);return}if(R==="away")return b.play!==u?void 0:(m(),C());if(u)return A("\u5148\u770B\u5B8C\u8FD9\u4E00\u6BB5\u706F\u5149");if(R==="up"&&!o()&&!a[E]){if(n.festival.locks()||n.festival.view().festival.offer||n.memories.view(E).memories.invite)return A("\u5148\u7ED3\u675F\u6311\u6218\u6216\u56DE\u5E94\u9080\u8BF7\uFF0C\u518D\u4E0A\u949F\u697C");if(n.yard.view().drafts[E])return A("\u6536\u597D\u6728\u7BB1\uFF0C\u518D\u4E0A\u949F\u697C");s().players[E].pose=y1(E),n.dirty=!0,n.memories.leave(E),a[E]=!0}else if(R==="down"&&a[E]&&!o())c[E]=a[E]=!1;else if(R==="release"&&a[E]&&c[E])c[E]=!1;else if(R==="pull"&&a[E]&&!c[E]){if(!n.pair)return A("\u7B49\u540C\u4F34\u56DE\u9547\uFF0C\u518D\u62C9\u7EF3");if(c[E]=!0,c.every(Boolean)){if(!o()&&!y(0))return;h=!1,u=as(),d=M+850,l.fill(!1)}}else return A("\u8BF7\u5148\u5230\u81EA\u5DF1\u7684\u949F\u7EF3\u65C1");f[E]=as(),C()}function w(T){if(!(!u||!n.pair||T-d<Ka(r()))){if(!l.every(Boolean)){T-d>Ka(r())+1800&&(m(),t(n));return}y(r()+1)&&(d=T,l.fill(!1),t(n))}}return{view:p,pose:T=>a[T]?g1(T):null,block:_,leave:g,act:x,tick:w}}var _3,Vt,as,Au=Z(()=>{Pn();vt();wu();tl();Eu();_3=5,Vt=()=>({step:-1}),as=()=>y3(12).toString("hex")});var S1={};Ht(S1,{eve:()=>Gt,festival:()=>et,memories:()=>wt,newEve:()=>Vt,newFestival:()=>ut,newMemories:()=>Mt,newTown:()=>Qe,ride:()=>Fn,version:()=>b3,yard:()=>ze});import{randomBytes as v3}from"node:crypto";function Fn(n,e,t,i){let s=()=>n.data.ride,r=()=>s()&&s().step<zn,o=[!1,!1],a=[null,null],c=[!1,!1],l=[!1,!1],f=[Nn(),Nn()],u=[0,0],d=null,h=0,p=null,m=!1,g=-1/0;function _(M){let E=s();return{ride:{step:E?.step??-1,plan:E?.plan??null,rideId:E?.id??null,turn:f[M],checked:[...o],ready:[...c],loading:p,play:d,elapsed:d?i()-h:0,issue:m}}}function y(){o.fill(!1),c.fill(!1),l.fill(!1),a.fill(null),p=d=null,f[0]=Nn(),f[1]=Nn()}function x(M,E){if(!r()&&!o.some(Boolean)||E.type==="ride"||E.type==="sync")return!1;let R=r()||o[M.seat];if(["motion","place","print"].includes(E.type))return!!R;if(E.type==="memories"&&["photo","tracks","read"].includes(E.op)||E.type==="memories"&&!R&&["lead","guide"].includes(E.op))return!1;let A=r()?"\u591C\u8F66\u5DF2\u7ECF\u51FA\u53D1\uFF0C\u56DE\u7AD9\u540E\u53EF\u4EE5\u7EE7\u7EED":"\u8BF7\u5148\u6536\u56DE\u8F66\u7968\uFF0C\u518D\u6539\u52A8\u5C0F\u9547";return["memories","festival","yard","eve"].includes(E.type)?M.send({type:E.type,ack:E.id,error:A,...E.type==="yard"?n.yard.view():{}}):M.send({type:"error",code:"paused",id:E.id}),!0}function w(M){let E=n.data,R={...E,revision:E.revision+1};if(s())R.ride={...s(),step:M},M===zn&&(R.players=E.players.map((A,C)=>({...A,pose:Ue(C)})));else{let A=m1(E,a);R=Qa(R,"train");let C={items:E.town.items.filter(v=>!v.packed).map(({id:v,x:S,z:I,r:k,kind:U,sign:N,eyes:z,opened:B,cups:H,score:Y})=>({id:v,x:S,z:I,r:k,kind:U,sign:N,...z&&{eyes:z},...H&&{cups:H},...Y&&{score:Y},opened:!!B})),looks:E.players.map(v=>v.look),hooks:E.festival.route.map(({seat:v,hook:S})=>({seat:v,hook:S})),points:E.memories.points};n.keepsake?.capture(C),R.ride={id:Nn(),step:0,plan:A,frozen:structuredClone(C)},R.players=E.players.map((v,S)=>({...v,pose:p1(S)}))}return e(n,R)?(m=!1,!0):(m=!0,y(),t(n),!1)}function T(M,E,R){let A=M.seat,C=n.data,v=s(),S=E.op,I=U=>M.send({type:"ride",ack:E.id,error:U}),k=()=>t(n,{peer:M,id:E.id});if(!me(E.id)||C.eve.step!==ui||C.notes.length!==6||C.festival.stamps.length!==3)return I("\u5148\u4E00\u8D77\u70B9\u4EAE\u6811\u9876\u7684\u661F");if(v?.step===zn)return I("\u672B\u73ED\u8F66\u5DF2\u7ECF\u56DE\u7AD9");if(S==="away"){E.pair===n.pair&&(r()||o[A])&&(y(),k());return}if(!n.pair||E.pair!==n.pair||E.turn!==f[A])return["seen","ready","point","horn"].includes(S)?void 0:I("\u8F66\u7968\u5DF2\u53D8\u5316\uFF0C\u8BF7\u548C\u540C\u4F34\u91CD\u65B0\u786E\u8BA4");if(S==="seen"){d&&E.play===d&&E.step===v.step&&R-h>=vu(v.step)-320&&(l[A]=!0);return}if(S==="point"||S==="horn"){if(!d||E.play!==d||v.step!==E.step||R<h||v.step===0||v.step===zn-1)return;if(S==="point"){if(![E.x,E.y,E.z].every(U=>Number.isFinite(U)&&Math.abs(U)<550)||R-u[A]<350)return;u[A]=R,n.peers[1-A]?.send({type:"ride",op:S,step:E.step,play:d,x:E.x,y:E.y,z:E.z})}else if(R-g>=2600){g=R;for(let U of n.peers)U?.send({type:"ride",op:S,play:d,step:v.step,seat:A})}return}if(S==="ready")return!p||E.loading!==p||c[A]?void 0:(c[A]=!0,c.every(Boolean)&&(p=null,d=Nn(),h=R+700,l.fill(!1)),k());if(d)return I("\u8BF7\u7B49\u591C\u8F66\u56DE\u7AD9");if(S==="cancel"&&o[A])return y(),k();if(S!=="check"||o[A]||E.step!==(v?.step??-1))return I("\u8BF7\u5148\u786E\u8BA4\u5F53\u524D\u8F66\u7968");if(!v){if(!Sn(C.players[A].pose))return I("\u5148\u5230\u7AD9\u53F0\u518D\u68C0\u7968");if(E.photo!==null&&!C.memories.photos.some(U=>U.id===E.photo))return I("\u53EA\u80FD\u9009\u62E9\u672C\u5C40\u76F8\u7247");if(E.revision!==C.revision)return I("\u8857\u666F\u6709\u53D8\u5316\uFF0C\u8BF7\u518D\u770B\u4E00\u773C\u8F66\u7968");if(n.festival.locks()||n.festival.view().festival.offer||n.memories.view(A).memories.invite||n.yard.view().drafts.some(Boolean))return I("\u8BF7\u5148\u6536\u5DE5\u3001\u7ED3\u675F\u6311\u6218\u6216\u56DE\u5E94\u9080\u8BF7");a[A]=E.photo}if(f[A]=Nn(),o[A]=!0,o.every(Boolean)){if(!v&&!w(0))return;m=!1,p=Nn()}k()}function b(M){if(!d||!n.pair)return;let{step:E}=s(),R=M-h-vu(E);if(!(R<0)){if(!l.every(Boolean)){R>1800&&(y(),t(n));return}w(E+1)&&(E+1===zn?y():(l.fill(!1),h=M),t(n))}}return{view:_,act:T,block:x,leave:y,tick:b}}var b3,Nn,Cu=Z(()=>{wu();vt();Qt();ji();bu();tl();Au();b3=6,Nn=()=>v3(12).toString("hex")});var E1={};Ht(E1,{eve:()=>Gt,festival:()=>et,memories:()=>wt,newEve:()=>Vt,newFestival:()=>ut,newMemories:()=>Mt,newTown:()=>Qe,reveal:()=>cs,ride:()=>Fn,version:()=>w3,yard:()=>ze});import{randomBytes as M3}from"node:crypto";function cs(n,e,t,i){let s=()=>n.data.reveal,r=()=>s()?.step??-1,o=[!1,!1],a=[!1,!1],c=[ls(),ls()],l=[0,0],f=null,u=0,d=!1;function h(x){return{reveal:{step:r(),source:s()?.source??null,ready:[...o],turn:c[x],play:f,elapsed:f?i()-u:0,issue:d}}}function p(){o.fill(!1),a.fill(!1),c[0]=ls(),c[1]=ls(),f=null}function m(x,w){return n.data.firstNight||!s()&&!o.some(Boolean)||["reveal","sync"].includes(w.type)?!1:["place","print","motion"].includes(w.type)?!!s()||o[x.seat]:w.type==="memories"&&["photo","tracks","read"].includes(w.op)||!s()&&!o[x.seat]&&["yard","act"].includes(w.type)?!1:(["yard","memories","festival","eve","ride"].includes(w.type)?x.send({type:w.type,ack:w.id,error:"\u540C\u4F34\u5728\u94C3\u67B6\u4E0B\u7B49\u4F60\uFF0C\u5148\u56DE\u7AD9\u53F0\u5427",...w.type==="yard"?n.yard.view():{}}):x.send({type:"error",code:"paused",id:w.id}),!0)}function g(x,w,T=s()?.source){let b=n.data,M={...b,revision:b.revision+1,reveal:{step:x,source:T}};if(x||(M.players=b.players.map((E,R)=>({...E,pose:Ue(R)}))),!e(n,M)){d=!0,p(),t(n);return}d=!1,a.fill(!1),x===Br?p():u=w,t(n)}function _(x,w,T){let b=n.data,M=x.seat,E=w.op,R=C=>x.send({type:"reveal",ack:w.id,error:C}),A=()=>t(n,{peer:x,id:w.id});if(!me(w.id)||b.ride?.step!==zn||b.notes.length!==6||r()===Br)return R("\u5148\u5750\u672B\u73ED\u8F66\u56DE\u5230\u94C3\u67B6");if(!n.pair||w.pair!==n.pair||w.turn!==c[M]){(E==="ready"||E==="cancel")&&R("\u8BF7\u7B49\u540C\u4F34\u4E00\u8D77\u56DE\u7AD9");return}if(E==="away"||E==="cancel"){o[M]&&(E==="away"||!f||!s())&&(p(),A());return}if(w.step===r()){if(E==="ready"){if(o[M])return A();if(!s()){if(!Sn(b.players[M].pose))return R("\u5148\u56DE\u5230\u94C3\u67B6\u4E0B");if(n.festival.locks()||n.festival.view().festival.offer||n.memories.view(M).memories.invite||n.yard.view().drafts.some(Boolean))return R("\u8BF7\u5148\u6536\u597D\u6728\u7BB1\uFF0C\u7ED3\u675F\u6311\u6218\u6216\u56DE\u5E94\u9080\u8BF7")}return c[M]=ls(),o[M]=!0,o.every(Boolean)&&(d=!1,f=ls(),u=T+(s()?620:0),a.fill(!1)),A()}if(!(!f||w.play!==f||T<u)){if(E==="touch"&&!s())return g(0,T,M);s()&&(E==="wipe"&&r()<2&&T-l[M]>=43&&T1(w.x)&&T1(w.y)&&(l[M]=T,n.peers[1-M].send({type:"reveal",op:E,play:f,step:w.step,x:w.x,y:w.y,down:w.down===!0,ms:T-u})),E==="seen"&&T-u>=xu(r())-240&&(a[M]=!0))}}}function y(x){if(!f||!n.pair)return;if(!s()){x-u>=h1&&g(0,x,"cat");return}let w=x-u-xu(r());w<0||(a.every(Boolean)?g(r()+1,x):w>1800&&(p(),t(n)))}return{view:h,act:_,leave:p,block:m,tick:y}}var w3,ls,T1,Ru=Z(()=>{vt();ji();Qt();bu();yu();Cu();w3=7,ls=()=>M3(12).toString("hex"),T1=n=>Number.isFinite(n)&&n>=0&&n<=1});var R1={};Ht(R1,{eve:()=>Gt,festival:()=>et,keepsake:()=>nl,memories:()=>wt,newEve:()=>Vt,newFestival:()=>ut,newMemories:()=>Mt,newTown:()=>Qe,reveal:()=>cs,ride:()=>Fn,version:()=>T3,yard:()=>ze});import{randomBytes as S3}from"node:crypto";function C1(n){let e=n.ride.frozen;return{schema:1,assets:1,...e.completed&&{completed:e.completed,stamps:e.stamps},version:e.version,items:e.items,hooks:e.hooks,points:e.points,pot:e.pot,perch:e.perch,players:n.players.map(({name:t,pose:{x:i,z:s,face:r,place:o}},a)=>({name:t,look:e.looks[a],pose:{x:i,z:s,face:r,place:o}})),notes:n.notes.map(({seq:t,seat:i,bell:s,gapMs:r,east:o,cat:a})=>({seq:t,seat:i,bell:s,gapMs:r,east:o,cat:a})),photos:n.memories.photos.map(({id:t,kind:i,anchor:s})=>({id:t,kind:i,anchor:s}))}}function nl(n,e,t,i){let s=()=>!!n.peers[0]?.inTown!=!!n.peers[1]?.inTown,r=null,o=0,a=-1/0,c=-1/0;function l(p){let m=n.data,g=m.town.items.filter(_=>!_.packed);m.festival.fair&&(p.completed=m.festival.completed,p.stamps=m.festival.stamps.slice()),p.version=m.town.version,p.items.forEach((_,y)=>{_.v=g[y].v,_.packed=!1}),p.pot=m.memories.pot,p.perch=os(g)}function f(p,m){let g=n.data;if(!g.reveal)return p;let _=g.firstNight,y=!!n.peers[m]?.inTown,x=n.peers[1-m];if(p.keepsake={saved:!!_,town:y,title:g.townTitle??"\u96EA\u677E\u9547",proposal:r,other:x?.ready?x.inTown?"town":"globe":"away",serial:g.titleVersion??0},s()&&(p.players[1-m].live=!1),y)return p;let w=_??C1(g);return p.town={items:w.items,version:w.version,sample:!1,last:Vr()},p.players=w.players.map((T,b)=>({...T,live:p.players[b].live})),p.notes=w.notes,p.drafts=Vr(),p.flags=Vr(),p.festival={...p.festival,...w.completed&&{completed:w.completed,stamps:w.stamps},route:w.hooks,active:null,offer:null},p.memories={photos:w.photos,pot:w.pot,perch:w.perch,invite:null,distance:fi(w.points)},p}function u(p,m){if(!n.data.reveal||p.inTown||m.type==="sync"||m.type==="reveal")return!1;if(m.type==="memories"){if(m.op==="tracks")return p.send({type:"memories",ack:m.id,points:(n.data.firstNight??n.data.ride.frozen).points}),!0;if(m.op==="read"||m.op==="photo")return!1}return["motion","place","print"].includes(m.type)||(["yard","festival","memories","ride","eve"].includes(m.type)?p.send({type:m.type,ack:m.id,error:"\u5148\u56DE\u5230\u9547\u91CC\u518D\u52A8\u624B",...m.type==="yard"?{drafts:Vr(),flags:Vr()}:{}}):p.send({type:"error",code:"paused",id:m.id})),!0}function d(){r=null}function h(p,m,g){let _=n.data,y=p.seat,x=m.op,w={peer:p,id:m.id},T=A=>p.send({type:"keepsake",ack:m.id,error:A});if(!me(m.id)||_.reveal?.step!==Br)return T("\u7B49\u4E24\u4EBA\u770B\u5B8C\u8FD9\u4E00\u591C");let b=y+m.id;if(_.keptReceipts?.includes(b))return t(n,w);function M(A){let C={..._,...A,revision:_.revision+1,keptReceipts:[...(_.keptReceipts??[]).slice(-63),b]};return e(n,C)?!0:(T("\u6CA1\u6709\u5B58\u597D\uFF0C\u8BF7\u91CD\u8BD5"),!1)}if(x==="seal"){if(!_.firstNight){let A={id:A1(),sealedAt:g,...structuredClone(C1(_))};if(!M({firstNight:A}))return}return t(n,w)}if(!_.firstNight)return T("\u5148\u628A\u9996\u591C\u7559\u597D");let E=n.yard.view().drafts,R=()=>n.festival.locks()||n.festival.view().festival.offer||n.memories.view(y).memories.invite;if(x==="enter"||x==="return"){let A=x==="enter";if(!!p.inTown!==A){if(!A&&(R()||E[y]||E[1-y]?.offer))return T("\u5148\u6536\u5DE5\uFF0C\u6216\u56DE\u5E94\u540C\u4F34\u7684\u9080\u8BF7");d(),n.yard.leave(y),n.memories.leave(y),p.inTown=A,i(n)}return p.send({type:"keepsake",ack:m.id})}if(x==="icing"&&p.inTown){let A=Un(_.town.items);if(!A||!A.eyes||A.v!==m.v||![0,1,2].includes(m.eye))return T("\u5E97\u62DB\u53D8\u4E86\uFF0C\u8BF7\u91CD\u65B0\u9009");if(R()||E.some(v=>v?.o.kind==="shop"))return T("\u8BF7\u5148\u6536\u5DE5\u6216\u7ED3\u675F\u9080\u8BF7");let C=A.eyes.slice();return C[y]=m.eye,A.eyes[y]!==m.eye&&!M({town:Ja(_.town,C)})?void 0:t(n,w)}if(p.inTown)return T("\u8BF7\u5148\u56DE\u5230\u9996\u591C\u7559\u5F71");if(x==="snow"||x==="play"){if(x==="snow"){if(g-a<950)return;a=g,o++}else{if(g<c)return;c=g+d1(_.firstNight.notes).at(-1).at-23120+930}for(let A of n.peers)A?.ready&&!A.inTown&&A.send({type:"keepsake",op:x,seat:y,snow:o});return}if(!n.pair||m.pair!==n.pair||s())return T("\u8BF7\u7B49\u4E24\u4EBA\u4E00\u8D77\u770B\u6C34\u6676\u7403");if(m.serial!==(_.titleVersion??0)||m.key!==(r?.key??null))return T("\u63D0\u8BAE\u53D8\u4E86\uFF0C\u8BF7\u518D\u770B\u4E00\u773C");if(x==="propose"){let A=E3(m.text);if(!A||[...A].length>10||!/^[\p{L}\p{N} ·]+$/u.test(A))return T("\u8BF7\u7528 1\uFF5E10 \u4E2A\u6587\u5B57\u6216\u6570\u5B57");if(A===(_.townTitle??"\u96EA\u677E\u9547"))return T("\u8FD9\u5DF2\u7ECF\u662F\u5C0F\u9547\u7684\u540D\u5B57\u4E86");r={from:y,text:A,key:A1()}}else if(x==="dismiss"&&r)d();else if(x==="agree"&&r&&r.from!==y){if(!M({townTitle:r.text,titleVersion:m.serial+1}))return;d()}else return T("\u7B49\u53E6\u4E00\u4F4D\u540C\u610F\u8FD9\u4E2A\u540D\u5B57");t(n,w)}return{capture:l,project:f,block:u,act:h,leave:d,split:s}}var T3,A1,E3,Vr,Iu=Z(()=>{vt();Or();yu();Fr();Ru();T3=8,A1=()=>S3(12).toString("hex"),E3=n=>typeof n=="string"?n.trim().normalize("NFC"):"",Vr=()=>[null,null]});var k1={};Ht(k1,{eve:()=>Gt,festival:()=>et,keepsake:()=>nl,memories:()=>wt,newEve:()=>Vt,newFestival:()=>P1,newMemories:()=>Mt,newTown:()=>Qe,reveal:()=>cs,ride:()=>Fn,version:()=>I1,yard:()=>ze});var I1,P1,Pu=Z(()=>{Fr();Iu();I1=9,P1=()=>({...ut(),completed:[],fair:{prizes:[],match:null,roof:null}})});var L1={};Ht(L1,{eve:()=>Gt,festival:()=>et,greeting:()=>C3,keepsake:()=>nl,memories:()=>wt,newEve:()=>Vt,newFestival:()=>P1,newMemories:()=>Mt,newTown:()=>Qe,reveal:()=>cs,ride:()=>Fn,version:()=>I1,yard:()=>ze});import{randomBytes as A3}from"node:crypto";function C3(n,e){let t=null;function i(){let c=t&&{kind:t.kind,key:t.key,from:t.from,playing:t.playing};for(let l of n.peers)l?.ready&&l.send({type:"greeting",offer:c})}function s(){t&&(t=null,i())}function r(){return!n.data.town?.free&&n.pair&&n.data.notes.length<6&&n.data.players.every(c=>c?.pose.place===10)}function o(){t&&(e()>=t.until||n.pair!==t.pair||!r())&&s()}function a(c,l){o(),r()&&l.pair===n.pair&&(l.op==="ask"&&!t&&["cocoa","hug"].includes(l.kind)?t={kind:l.kind,key:A3(12).toString("hex"),from:c.seat,pair:n.pair,playing:!1,until:e()+25e3}:t&&t.key===l.key&&(l.op==="cancel"?t=null:l.op==="accept"&&t.from!==c.seat&&!t.playing&&(t.playing=!0,t.until=e()+5400))),i()}return{act:a,tick:o,clear:s,get playing(){return!!t?.playing}}}var D1=Z(()=>{Pu()});import{gzipSync as U1}from"node:zlib";import{createServer as R3}from"node:http";import{readFileSync as ku,mkdirSync as I3}from"node:fs";import{resolve as Gr,dirname as P3}from"node:path";import{fileURLToPath as z1}from"node:url";import{isIPv4 as k3}from"node:net";var gx=un(Ih(),1),xx=un($r(),1),yx=un(pi(),1),_x=un(pl(),1),vx=un(xl(),1),bx=un(Ml(),1),to=un(Qr(),1),Sl=un(Fh(),1);import Mx from"node:os";function wx(){return Object.entries(Mx.networkInterfaces()).sort(([n],[e])=>Number(/virtual|vEthernet|VMware|VPN|WSL/i.test(n))-Number(/virtual|vEthernet|VMware|VPN|WSL/i.test(e))).flatMap(([,n])=>n||[]).find(n=>!n.internal&&n.family==="IPv4"&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address))?.address}function Oh(n,e,t=wx){let i=new Map,s=new Set,r,o="",a=(u,d)=>u.send({type:"sharing",origin:i.has(u)?o:"",error:d});function c(){let u=r;r=null,o="",u?.close(),u?.closeAllConnections()}function l(u){if(i.delete(u)){for(let d of s)(!i.size||d.owner===u)&&d.close(4002);i.size||c()}}function f(u,d){let h=u.room;if(!u.ready||!h?.data.town?.free||h.peers[0]!==u)return a(u,"\u4EC5\u81EA\u7531\u9547\u7684\u623F\u4E3B\u53EF\u4EE5\u5F00\u542F\u9080\u8BF7\u3002");if(!d){l(u),a(u);return}if(r){i.set(u,h.data.id),o&&a(u);return}let p=t();if(!p)return a(u,"\u672A\u627E\u5230\u5C40\u57DF\u7F51\u5730\u5740\uFF0C\u8BF7\u8FDE\u63A5\u5BB6\u91CC\u7684 Wi-Fi \u540E\u91CD\u8BD5\u3002\u4E5F\u53EF\u5728\u672C\u673A\u53E6\u5F00\u4E00\u7A97\u3002");i.set(u,h.data.id);let m=n({attach(g){s.add(g),g.once("close",()=>s.delete(g))},allows(g,_){if(r!==m||!(g?.type==="check"||g?.type==="board"&&g.seat===1))return!1;for(let[y,x]of i)if(x===g.room&&y.room.peers[0]===y)return _.owner=y,!0;return!1}});r=m,m.once("error",()=>{if(r!==m)return;let g=[...i.keys()];i.clear(),c();for(let _ of g)a(_,"\u5F53\u524D\u7F51\u7EDC\u65E0\u6CD5\u5F00\u542F\u9080\u8BF7\uFF0C\u8BF7\u68C0\u67E5\u672C\u673A\u7F51\u7EDC\uFF0C\u6216\u5728\u540C\u4E00\u53F0\u7535\u8111\u4E0A\u53E6\u5F00\u4E00\u7A97\u3002")}),m.listen(e(),p,()=>{if(r!==m){m.close();return}o="http://"+p+":"+m.address().port;for(let g of i.keys())a(g)})}return{change:f,leave:l,close(){i.clear(),c()}}}Se();Qt();vt();ji();import{createHash as TM,randomBytes as EM}from"node:crypto";import{DatabaseSync as AM}from"node:sqlite";ea();Ie();Tn();Ie();function nf(n,e,t,i){let{x:s,z:r,face:o}=n,a=Math.cos(o),c=Math.sin(o);return{x:s+e*a+i*c,y:ve(s,r)+t,z:r+e*c-i*a}}var ca=n=>nf(n,.226,1.184,.458);pe();Ie();Tn();var{cos:s8,sin:r8,max:o8,min:a8,atan2:l8,hypot:c8}=Math;var{sin:An,cos:dr,hypot:Rb,atan2:Hp,min:$i,max:ni}=Math,Ib=["roll","lift","dress","show"],sf=[0,4.53,7.28,11.74],rf=[0,3.72,2.62,3.68],Xe=(n,e,t)=>n+(e-n)*t,Wp=(n,e,t)=>n+Hp(An(e-n),dr(e-n))*t,Zi=n=>$i(1,ni(0,n)),fa=ve(-5.7,15.6),Pb=nn(13.24).points;function Xp(n,{op:e,role:t,choice:i,seat:s,actor:r,t:o,start:a,frame:c}){if(!$e.some(R=>R.role===t))return{error:"\u627E\u5C0F\u67DA\u6216\u51AC\u8C46\u4E00\u8D77\u73A9\u5427\u3002"};let l=n.snow||{},f=l.build?.until>o?l.build:null,u=(l.rounds||[]).filter(R=>R.end>o),d=(c?.kids?.t??o%32)+(a-o),h=d>4.53&&d<7.33?d<5.68?4.53:7.33:d>24.69&&d<26.83?26.83:d,p=u.length?l.pause:{start:a,at:d,rest:h,choice:c?.kids?.choice},m=ca(r),g=R=>({text:R,duration:1.05});if(e==="build"){if(i&&!["pine","berry"].includes(i))return{error:"\u9009\u4E00\u9876\u5723\u8BDE\u5E3D\u5427\u3002"};if(u.length)return{error:"\u63A5\u4F4F\u96EA\u7403\u518D\u6765\u5806\u5427\uFF01"};let R={seat:s,start:a,role:t,from:m};if(f&&o<f.end){if(f.users.some(I=>I.seat===s))return{error:"\u4F60\u5DF2\u7ECF\u5728\u5E2E\u5FD9\u5566\uFF0C\u7B49\u8FD9\u4E00\u56E2\u6EDA\u597D\u3002"};if(f.end-a<1.14)return{error:"\u5C31\u5FEB\u597D\u4E86\uFF0C\u63A5\u7740\u6765\u4E0B\u4E00\u6B65\u5427\uFF01"};let S=a+ni(1.13,(f.end-a)*.78);return R.role===f.users[0].role&&(R.role=t==="child"?"pippin":"child"),n.snow={...l,build:{...f,users:[...f.users,R],end:S,until:f.until-f.end+S}},g("\u4E24\u4E2A\u4EBA\u4E00\u8D77\u52A0\u628A\u52B2\uFF01")}let A=(f?.n||0)+1;if(A>3)return{error:"\u96EA\u4EBA\u5806\u597D\u5566\uFF0C\u6765\u5F20\u5408\u5F71\u5427\uFF01"};let C=a+rf[A],v=A===3&&i==="berry"?"berry":"pine";return n.snow={pause:p,build:{n:A,start:a,end:C,choice:v,users:[R],until:C+(A===3?45:300)}},g([null,"\u628A\u96EA\u56E2\u6EDA\u7ED9\u5C0F\u67DA\u548C\u51AC\u8C46\uFF01","\u4E00\u8D77\u6258\u4F4F\uFF0C\u6162\u6162\u5F80\u4E0A\u62AC\uFF01",v==="pine"?"\u7ED9\u96EA\u4EBA\u6234\u4E0A\u677E\u7EFF\u793C\u5E3D\uFF01":"\u7ED9\u96EA\u4EBA\u6234\u4E0A\u7EA2\u8393\u7ED2\u5E3D\uFF01"][A])}if(e!=="throw")return{error:"\u8BF7\u9009\u62E9\u5806\u96EA\u4EBA\u6216\u6253\u96EA\u4ED7\u3002"};if(f?.end>o)return{error:"\u5148\u628A\u624B\u91CC\u7684\u96EA\u56E2\u653E\u597D\u5427\u3002"};if(u.some(R=>R.seat===s))return{error:"\u7B49\u5B69\u5B50\u4EEC\u628A\u96EA\u7403\u6254\u56DE\u6765\u5427\uFF01"};let _=R=>!u.some(A=>A.role===R.role),y=$e.find(R=>R.role===t&&_(R))||$e.find(_);if(!y)return{error:"\u5FEB\u8EB2\u5F00\uFF0C\u5B69\u5B50\u4EEC\u8FD8\u5728\u6254\u96EA\u7403\uFF01"};let x=Pb[y.role],w=Rb(r.x-x.x,r.z-x.z),T=$i(1.14,.47+.084*w),b=a+.55+T,M=b+1.46,E=M+T+.71;return u.push({start:a,seat:s,role:y.role,from:m,x:r.x,z:r.z,flight:T,hit:b,back:M,end:E}),n.snow={pause:p,build:f&&{...f,until:ni(f.until,E+1)},rounds:u},g(y.name+"\u63A5\u62DB\uFF01\u5C0F\u5FC3\u56DE\u656C\u7684\u96EA\u7403\uFF01")}function of(n,e,t,i){return{x:Xe(n.x,e.x,t),y:Xe(n.y,e.y,t)+4.905*i**2*t*(1-t),z:Xe(n.z,e.z,t),vx:(e.x-n.x)/i,vy:(e.y-n.y)/i+4.905*i*(1-2*t),vz:(e.z-n.z)/i}}function kb(n,e,t,i){let{role:s,x:r,z:o,hit:a,back:c,seat:l,start:f,from:u,flight:d}=e;if(n<f||n>e.end)return;let h=s==="child"?0:1,p=h?1:-1,m=$e[h].size,g=t.points[s],_=Hp(r-g.x,o-g.z),y=ie(f,f+.66,n)*(1-ie(c+d,e.end,n));g.yaw=Wp(g.yaw,_,y);let x=g.action={look:0},w=ie(a-.41,a-.06,n)*(1-ie(a+.038,a+.32,n));if(n<a+.32&&(x.crouch=.88*w,x.bow=.641*w,x.lean=p*.94*w,x.pitch=-.247*y,x.talk=w,x.hands=[-1,1].map(S=>[S*.298,.641,.312,w])),n>=f+.55&&n<a+.61){let S=Zi(1+(n-a)/d),I={x:g.x+.207*p*dr(_),y:fa+.703,z:g.z-.207*p*An(_)};i.push({...of(u,I,S,d),role:s,index:l,seat:l,u:S,after:n-a,back:!1,radius:.086})}let T=1.68+(n-c)/.694;if(T>=0&&T<2.39&&lr(T,p,x),T<.396)return;let b=lr($i(T,1.68),p,{}),M=ie(.396,.639,T),E=b[0]*p*m,R=(b[2]+.142)*m-.061*(1-M),A={x:g.x+dr(_)*E+An(_)*R,y:fa+Xe(.008,(b[1]+.016)*m,M),z:g.z-An(_)*E+dr(_)*R},C={x:r-.29*An(_),z:o-.29*dr(_),y:ve(r,o)+.87},v=Zi((n-c)/d);i.push({...of(A,C,v,d),role:s,index:l+2,seat:l,u:v,after:n-c-d,back:!0,radius:.083*M})}function Lb(n,e){let{n:t,users:i,end:s,start:r}=n,o=i[1]?.start??s,a=e<o?e:Xe(o,r+rf[t],Zi((e-o)/(s-o||1))),c=t===1?.54:0;return Xe(sf[t-1],sf[t],Zi((a-r-c)/(rf[t]-c)))}function Db(n,e,t,i,s){let{from:r,start:o,seat:a,role:c}=e,l=$i(n.n===1?1.71:1.08,n.end-o-.55),f=t-o-.55;if(f<0||f>l+.43)return;let u=Zi(f/l),d=n.n===1&&c==="child"?i.body:i.head,h={x:d.x,y:fa+d.y+(n.n===3?.196:0),z:d.z},p=of(r,h,u,l),m=n.n===1,g=m?.104+.063*u:.097;if(m){let _=Zi(f/.45);p.y=Xe(r.y,fa+g,_*_)+.083*An(Math.PI*ie(.45,.76,f)),p.vy=0}s.push({...p,seat:a,role:c,index:a+4,build:n.n,back:!1,u,after:f-l,radius:g})}function Gp(n,e,t){if(!(t>=1))for(let{role:i}of $e){let s=n.points[i],r=e[i];s.x=Xe(r.x,s.x,t),s.z=Xe(r.z,s.z,t),s.yaw=Wp(r.yaw,s.yaw,t),s.walk=$i(1,Xe(r.walk,s.walk,t)+4*t*(1-t)*.57),s.distance=Xe(r.distance,s.distance,t);for(let c of["crouch","bow","pitch","look","nod","lean","jump","talk"])s.action[c]=Xe(r.action[c]||0,s.action[c]||0,t);let o=r.action.hands,a=s.action.hands;(o||a)&&(s.action.hands=[0,1].map(c=>{let l=o?.[c],f=a?.[c];return!l||!f?[...(l||f).slice(0,3),(l||f)[3]*(f?t:1-t)]:l.map((u,d)=>Xe(u,f[d],t))}))}}function Ub(n,e){let{t}=n,{build:i,pause:s}=e,r=i?sf[i.n]+(t-i.until):t<s.start?s.at+(t-s.start):s.rest+ni(0,t-ni(...e.rounds.map(o=>o.end)));n.kids=nn(r),r<32&&(n.kids.choice=i?.choice??e.pause.choice),Object.assign(n.points,n.kids.points)}function qp(n,e){let{t}=n,i=e?.snow,s=i?.build?.until>t?i.build:null,r=(i?.rounds||[]).filter(u=>u.end>t&&u.start<=t),o=[],a=s?.n||0,c=n.snow={step:a,stage:Ib[a],choice:s?.choice||"pine",until:s?.until||0,busyUntil:s?.end||0,seats:s?.users.map(u=>u.seat)||[],shots:o};if(!s&&!r.length)return i?.pause&&Ub(n,i),c;let{pause:l}=i,f=s?nn(Lb(s,t)):nn(Xe(l.at,l.rest,ie(l.start,l.start+.75,t)));if(f.choice=s?c.choice:i.pause.choice,s){if(s.n===1&&t<s.start+.54){let u=ie(s.start,s.start+.54,t),d=nn(i.pause.at+$i(0,t-s.start));Gp(f,d.points,u);for(let h of["head","body"])for(let p of["x","radius","rotation","y"])f[h][p]=Xe(d[h][p],f[h][p],u);f.t=d.t,f.fall=d.fall,f.rewind=1-u,f.choice=i.pause.choice}for(let u of s.users)Db(s,u,t,f,o);if(t>s.end)for(let[u,{role:d}]of $e.entries()){let h=f.points[d].action;h.look=.344*An(1.87*t+u),h.nod=.31*ni(0,An(2.67*t+u))**5}}if(r.length){let u=ni(...r.map(h=>ie(h.start,h.start+.83,t)*(1-ie(h.end-.63,h.end,t)))),d=f.points;f.points=nn(13.24).points;for(let h of r)kb(t,h,f,o);Gp(f,d,u),f.shot&&(f.shot.radius*=1-u)}return n.kids=f,Object.assign(n.points,f.points),c}rn();la();var Yp={station:["\u677E\u6728\u7AD9\u957F","\u6B22\u8FCE\u6765\u96EA\u677E\u9547\uFF01","\u54EA\u53EA\u94C3\u6700\u54CD\uFF1F","\u6700\u5DE6\u8FB9\uFF0C\u542C\u7740\u50CF\u706B\u8F66\u3002","\u90A3\u6700\u53F3\u8FB9\u5462\uFF1F","\u50CF\u96EA\u843D\u5728\u8F66\u7A97\u4E0A\u3002","\u4F60\u4E5F\u5750\u8FC7\u591C\u8F66\u5417\uFF1F","\u5750\u8FC7\uFF0C\u9760\u7A97\u6570\u661F\u661F\u3002","\u6570\u4E86\u591A\u5C11\u9897\uFF1F","\u6570\u5230\u4E03\u9897\u5C31\u7761\u7740\u5566\uFF01"],post:["\u51AC\u9752","\u55E8\uFF0C\u8DEF\u4E0A\u5C0F\u5FC3\u6ED1\uFF01","\u90AE\u5305\u91CC\u88C5\u7740\u4EC0\u4E48\uFF1F","\u4E00\u5C01\u5BC4\u7ED9\u96EA\u4EBA\u7684\u4FE1\u3002","\u5730\u5740\u600E\u4E48\u5199\u7684\uFF1F","\u7EA2\u9F3B\u5B50\uFF0C\u84DD\u56F4\u5DFE\u6536\u3002","\u8C01\u5BC4\u7684\u4FE1\u6700\u591A\uFF1F","\u5C0F\u67DA\uFF0C\u6BCF\u5929\u4E0B\u96EA\u5C31\u5199\u3002","\u5199\u7ED9\u8C01\u5440\uFF1F","\u7ED9\u6CA1\u89C1\u8FC7\u96EA\u7684\u5916\u5A46\u3002"],lantern:["\u963F\u6F88","\u55E8\uFF01\u6765\u70E4\u70E4\u624B\u5427\u3002","\u706F\u91CC\u85CF\u4E86\u4EC0\u4E48\uFF1F","\u4F60\u731C\uFF0C\u662F\u4E0D\u662F\u661F\u661F\uFF1F","\u4E00\u5B9A\u662F\u8424\u706B\u866B\uFF01","\u5618\uFF0C\u5B83\u4EEC\u7761\u7740\u5566\u3002","\u5DE1\u706F\u4F1A\u8FF7\u8DEF\u5417\uFF1F","\u6211\u6709\u4E2A\u5E26\u8DEF\u7684\u670B\u53CB\u3002","\u662F\u90A3\u53EA\u5C0F\u72D7\u5417\uFF1F","\u662F\u5440\uFF0C\u4E00\u8DEF\u6447\u5C3E\u5DF4\uFF01"],baker:["\u699B\u679C\u5E08\u5085","\u6765\uFF0C\u95FB\u95FB\u59DC\u997C\u9999\uFF01","\u4ECA\u5929\u70E4\u4E86\u4EC0\u4E48\uFF1F","\u6EE1\u6EE1\u4E00\u76D8\u5C0F\u661F\u661F\uFF01","\u6211\u60F3\u5C1D\u4E00\u9897\u3002","\u5C0F\u5FC3\uFF0C\u7CD6\u971C\u8FD8\u70EB\u5462\u3002","\u80FD\u6559\u6211\u505A\u59DC\u997C\u5417\uFF1F","\u5148\u5077\u5077\u52A0\u4E00\u70B9\u8089\u6842\u3002","\u8FD8\u8981\u52A0\u4EC0\u4E48\uFF1F","\u4E24\u4E2A\u4EBA\u4E00\u8D77\u63C9\u7684\u9762\uFF01"],gift:["\u8393\u8393","\u8282\u65E5\u5FEB\u4E50\u5440\uFF01","\u793C\u76D2\u91CC\u662F\u4EC0\u4E48\uFF1F","\u4E00\u6761\u7EC7\u4E86\u534A\u51AC\u7684\u56F4\u5DFE\u3002","\u9001\u7ED9\u8C01\u5462\uFF1F","\u9001\u7ED9\u603B\u5728\u5916\u5934\u7684\u90AE\u5DEE\u3002","\u5E2E\u6211\u6311\u6761\u7F0E\u5E26\u5427\u3002","\u677E\u9488\u7EFF\u8FD8\u662F\u8393\u679C\u7EA2\uFF1F","\u5C31\u9009\u8393\u679C\u7EA2\uFF01","\u518D\u7F00\u4E00\u9897\u91D1\u94C3\u94DB\u5427\u3002"],skate:["\u9732\u9732","\u6765\u8DDF\u6211\u6ED1\u4E00\u5708\u5427\uFF01","\u8F6C\u5708\u4F1A\u5934\u6655\u5417\uFF1F","\u6709\u4E2A\u5C0F\u7A8D\u95E8\u3002","\u5FEB\u6559\u6559\u6211\uFF01","\u76EF\u7740\u5BF9\u5CB8\u90A3\u76CF\u706F\u3002","\u51B0\u4E0B\u6709\u4EC0\u4E48\uFF1F","\u521A\u521A\u95EA\u8FC7\u4E00\u6761\u94F6\u7EBF\u3002","\u5C0F\u9C7C\u5728\u6E38\u5417\uFF1F","\u5B83\u4E5F\u5728\u5B66\u6211\u8F6C\u5708\u5440\uFF01"],keeper:["\u8001\u67CF","\u8F7B\u70B9\uFF0C\u96EA\u5154\u5728\u7761\u89C9\u3002","\u96EA\u5154\u8EB2\u5728\u54EA\u513F\uFF1F","\u770B\u96EA\u5730\u4E0A\u7684\u5C0F\u811A\u5370\u3002","\u600E\u4E48\u53EA\u6709\u4E24\u6392\uFF1F","\u540E\u811A\u8DF3\u5230\u524D\u5934\u5566\uFF01","\u4F60\u6700\u7231\u54EA\u68F5\u6811\uFF1F","\u5C71\u9876\u90A3\u68F5\u6B6A\u8116\u677E\u3002","\u5B83\u600E\u4E48\u6B6A\u4E86\uFF1F","\u4F4E\u7740\u5934\u542C\u5B69\u5B50\u5531\u6B4C\u3002"],bridge:["\u6817\u5B50","\u8FC7\u6865\u5F53\u5FC3\u811A\u4E0B\uFF01","\u6865\u4E0B\u662F\u8C01\u5728\u5531\u6B4C\uFF1F","\u5C0F\u6EAA\uFF0C\u51BB\u4E0D\u4F4F\u5B83\u3002","\u5B83\u5531\u4E86\u591A\u4E45\uFF1F","\u4ECE\u6211\u5C0F\u65F6\u5019\u5531\u5230\u73B0\u5728\u3002","\u770B\u89C1\u661F\u661F\u4E86\u5417\uFF1F","\u6709\u4E24\u9897\u843D\u5728\u6C34\u91CC\u4E86\u3002","\u80FD\u635E\u8D77\u6765\u5417\uFF1F","\u4E00\u78B0\u5C31\u53D8\u6210\u4E00\u767E\u9897\uFF01"],child:["\u5C0F\u67DA","\u4E00\u8D77\u73A9\u96EA\u5427\uFF01","\u96EA\u4EBA\u53EB\u4EC0\u4E48\uFF1F","\u5B83\u53EB\u5927\u96EA\u7403\uFF01","\u5B83\u6015\u4E0D\u6015\u51B7\uFF1F","\u7ED9\u5B83\u56F4\u6761\u56F4\u5DFE\u5427\u3002","\u6253\u96EA\u4ED7\u5417\uFF1F","\u597D\u5440\uFF0C\u6211\u548C\u51AC\u8C46\u4E00\u961F\uFF01","\u6211\u4EEC\u4E5F\u4E24\u4E2A\u4EBA\uFF01","\u90A3\u5C31\u6BD4\u6BD4\u8C01\u8EB2\u5F97\u5FEB\uFF01"],pippin:["\u51AC\u8C46","\u5FEB\u6765\u5E2E\u6211\u4EEC\u5440\uFF01","\u96EA\u4EBA\u7F3A\u70B9\u4EC0\u4E48\uFF1F","\u8FD8\u7F3A\u4E00\u9876\u5C0F\u5E3D\u5B50\u3002","\u6234\u6211\u7684\u600E\u4E48\u6837\uFF1F","\u54C7\uFF0C\u5B83\u548C\u4F60\u4E00\u6837\u5566\uFF01","\u4F60\u85CF\u597D\u4E86\u5417\uFF1F","\u8EB2\u5728\u96EA\u4EBA\u540E\u9762\u5566\uFF01","\u6211\u770B\u89C1\u4F60\u4E86\uFF01","\u5618\uFF0C\u522B\u544A\u8BC9\u5C0F\u67DA\uFF01"]},Cn=n=>Object.hasOwn(Yp,n)?Yp[n]:null,zb=new Map([["hello",0],["a",2],["a1",4],["b",6],["b1",8]]);function af(n,e,t){let i=zb.get(e);if(i!==void 0)return!t&&!i?Cn(n)[0]+"\uFF0C\u4F60\u597D\uFF01":Cn(n)[i+Number(t)]}function jp(n,e,t,i){if(!Cn(n))return[];let s=e?.chat?.[n],r=s&&t<s.end+18?s.turns.at(-1).id:null;return(r==="a"?["a1","b"]:r==="b"?["b1","a"]:r==="a1"?["b","a"]:["a","b"]).map(a=>({id:a,label:af(n,a,!1)}))}var $p=n=>n==="child"||n==="pippin",Jp=new Map(We.map((n,e)=>[n.role,{r:n,phase:e*23.174}])),ua=n=>n<=0?0:n>=1?1:n*n*(3-2*n),pr=(n,e,t,i)=>ua((n-e)/i)*ua((t-n)/i),Nb=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),an=.31,Zp=n=>n==="hello"?1.37:1.75;function ha(n,e){if(!n)return e;let t=e-n.end,i=n.end-n.hold+an/2;return t<an?n.hold+t**2/(2*an):e-i*(1-ua((t-an)/(i*2)))}function Fb(n,e){return e<n.start?ha(n.before,e):e<n.end?n.hold-Math.max(0,n.start+an-e)**2/(2*an):ha(n,e)}function Ob(n,e){if(n==="post"||n==="lantern"||n==="baker")return aa(e).points[n];let{r:t,phase:i}=Jp.get(n);return sn(t,e+i)}function Kp(n,e){let{role:t,seat:i,actor:s,choice:r,op:o,t:a}=e;if(typeof t!="string"||!Cn(t)||!e.frame.points[t])return{error:"\u8FD9\u4F4D\u8857\u574A\u4E0D\u5728\u8FD9\u91CC\u3002"};let c=n.chat?.[t],l=c&&a<c.end,f=o==="hello"?"hello":r,u=l&&a<c.start+.18&&c.turns[0].id===f&&c.turns[0].seat!==i;if(o!=="hello"&&(o!=="talk"||r==="hello"||!u&&!jp(t,n,a,i).some(_=>_.id===r)))return{error:"\u6362\u4E2A\u8BDD\u9898\u8BD5\u8BD5\u5427\u3002"};let d=l?c.turns.filter(_=>_.end>a):[];if(d.length>1||d.some(_=>_.seat===i&&_.start+Zp(_.id)>e.start))return{error:"\u5148\u542C\u542C\u8FD9\u53E5\u56DE\u8BDD\u5427\u3002"};let h=Math.max(e.start,l?c.end:0),p=h+(f==="hello"?3.6:4.55),m=Array.from(String(e.name??"").trim()).slice(0,6).join("")||(i?"\u65C5\u5BA2\u4E59":"\u65C5\u5BA2\u7532");d.push({id:f,seat:i,name:m,start:h,end:p,x:s.x,z:s.z});let g={role:t,start:l?c.start:h,hold:l?c.hold:ha(c,h)+an/2,end:p,turns:d};return l&&c.before&&(g.before=c.before),!l&&c&&ha(c,a)!==a&&(g.before={end:c.end,hold:c.hold}),n.chat={...n.chat,[t]:g},{start:h,duration:Zp(f),text:d.length>1?"\u7B49\u8FD9\u53E5\u8BF4\u5B8C\u5C31\u8F6E\u5230\u4F60\u5566\u3002":f==="hello"?"\u5411"+Cn(t)[0]+"\u6325\u6325\u624B\u3002":"\u95EE\u95EE"+Cn(t)[0]+"\u5427\u3002"}}function Bb(n,e,t){let{role:i,turns:s}=n,{id:r,start:o,end:a,seat:c}=t,l=o+(r==="hello"?1.47:1.84),f=e>=l,u=pr(e,f?l:o,f?a:l,.18),d=f?Cn(i)[0]:t.name,h=f?i:"player",p=af(i,r,f);return{role:i,seat:c,start:o,end:a,choice:r,speaker:h,name:d,text:p,line:{speaker:h,name:d,text:p,opacity:u,seat:c},reply:f,participants:[...new Set(s.map(g=>g.seat))],queued:s.at(-1).start>e}}function Vb(n,e,t,i,s){let{start:r,end:o,role:a}=e,c=$p(a),l=pr(s,r,o,.48),f=n.action??={},u=e.turns[0],d=x=>Math.atan2(x.x-n.x,x.z-n.z),h=d(t);u!==t&&(h=d(u)+Me(d(u),h)*ua((s-t.start)/.49));let p=Me(n.yaw,h);c||(n.yaw+=p*l*.87);let m=s-t.start,g=pr(m,.25,t.id==="hello"?2.04:1.31,.38),_=pr(m,.91,1.61,.32),y=(x,w)=>f[x]=(f[x]||0)*(1-l)+w*l;y("look",c?Math.max(-.64,Math.min(.64,p)):p*.13),y("talk",i.reply?i.line.opacity:0),y("wave",g*(t.id==="hello"?1:.43)),y("nod",_*.77+.54*pr(s,t.end-.97,t.end-.32,.3)),y("lean",.28*Math.sin(3.8*m)),n.action=f}function Qp(n,e){let{t,points:i,street:s}=n,r=n.chats=[];n.chat=null;for(let o of Object.values(e?.chat??{})){let{role:a,start:c,end:l,turns:f}=o;if(!i[a])continue;let u=Fb(o,t),d=Jp.get(a)?.r,h=!$p(a)&&(d?.end||d?.circle)&&u!==t,p=t>=c&&t<l,m=p;if(h){let y=i[a],x=i[a]=Ob(a,u);t>=c&&(x.walk*=Math.min(1,Math.max(0,1-(t-c)/an,(t-l)/an))),s.points[a]&&(m||=Nb(x,y)>.14,m?p||(x.action={street:!0,look:0}):x.action=y.action)}if(s.points[a]){let[y]=s.lines;if(m&&y&&(y.speaker===a||y.listener===a)){let x=y.speaker===a?y.listener:y.speaker;i[x].action.talk=0,s.lines=[]}s.points[a]=i[a]}if(!p)continue;let g=f.find(y=>t<y.end),_=Bb(o,t,g);Vb(i[a],o,g,_,t),r.push(_),(!n.chat||_.start>n.chat.start)&&(n.chat=_)}return n}Re();Ie();rn();Zc();hr();Re();Se();Qt();rn();var{hypot:da,atan2:E8,sin:Gb,cos:Hb}=Math,A8=de.smoothstep,Wb=(n,e)=>da(n.x-e.x,n.z-e.z);function lf(n,e,t,i){let s=Math.max(1,Math.ceil(Wb(n,e)/.063));for(let r=0;r<=s;r++){let o=n.x+(e.x-n.x)*r/s,a=n.z+(e.z-n.z)*r/s;if(Pe(o,a,.309,He)||t==="spaniel"&&da(o,a)<8.76||t==="corgi"&&(a<121.64||da(o-23.194,a-122.018)<.54)||i&&da(o-i.x,a-i.z)<.52)return!1}return!0}function Xb(n,e,t,i){let s=[[n,e]];if(t==="corgi"){let r=[{x:24.98,z:126.065},{x:23.289,z:126.213},{x:21.885,z:126.24}];n.x<24.15&&r.reverse();for(let o of[r,r.slice(0,2),r.slice(1),[r[1]]])s.push([n,...o,e])}for(let r of s){if(r.some((c,l)=>l&&!lf(r[l-1],c,t,i)))continue;let o=r.map(({x:c,z:l})=>new D(c,0,l)),a=new Ee(o,!1,"catmullrom",.278);if(!(a.getLength()<.045)&&!a.getSpacedPoints(84).some(c=>!lf(c,c,t,i)))return a}}var C8=new D,R8=new D;function e0(n,e,t,i,s,r=1.483,o){for(let a of[0,.46,-.46,.97,-.97]){let c=i+a,l={x:t.x+Gb(c)*r,z:t.z-Hb(c)*r,yaw:-c},f=Xb(e,l,n.role,s);if(f&&o&&(f=o(f,u=>lf(u,u,n.role,s))),f)return{curve:f,to:l}}}rn();hr();Re();var ff=de.clamp,{hypot:t0,atan2:n0,acos:i0,cos:qb,sin:Yb,PI:jb}=Math,cf=We.find(n=>n.role==="corgi"),Zb=We.find(n=>n.role==="spaniel"),uf=We.indexOf(cf)*23.174;function Ji(n,e){return n?e-n.delay-ff(e-n.start,0,n.end-n.start):e}function $b(n,e){let i=s=>t0(s.x-n.x,s.z-n.z);return(s,r)=>{let[o,a]=s.points,c=a.x-o.x,l=a.z-o.z,f=ff(((n.x-o.x)*c+(n.z-o.z)*l)/(c*c+l*l),0,1),u=y=>t0(y.x-e.x,y.z-e.z)>.54;if(i({x:o.x+f*c,z:o.z+f*l})>=1.04){let y=new bn(o,a);return y.getSpacedPoints(84).every(u)?y:null}if(i(o)<=1.04||i(a)<=1.04)return null;let d=n0(o.z-n.z,o.x-n.x),h=n0(a.z-n.z,a.x-n.x),p=i0(1.04/i(o)),m=i0(1.04/i(a)),g=Me(d,h),_=g>=0?1:-1;for(let y of[g,g-2*jb*_]){let x=Math.sign(y),w=y-x*(p+m),T=Math.max(1,Math.ceil(Math.abs(w)/.47)),b=[o];for(let E=0;E<=T;E++){let R=d+x*p+w*E/T;b.push(new D(n.x+1.04*qb(R),0,n.z+1.04*Yb(R)))}b.push(a);let M=new Ee(b);if(M.getSpacedPoints(128).every(E=>i(E)>1&&u(E)&&r(E)))return M}}}function hf(n){let{role:e,start:t,delay:i,target:s,other:r,stay:o}=n,a=t-i,c=e==="spaniel"?ti(a).points:null,l=c?c.spaniel:sn(cf,a+uf),f=e0(c?Zb:cf,l,s,s.face,r,o?1.483:2.54,c&&$b(c.husky,s));if(!f)return null;let{curve:u,to:d}=f,h=u.getLength(),p=h/1.61+.46,m=new D,g=new D;function _(y,x){if(y<t||y>=x.end)return;let w=y>=x.leave,T=w?x.end-y:y-t;if(!w&&T>=p)return{...d,distance:l.distance+h,walk:0,rest:!0};let b=ff(T/p,0,1),M=.216/p,E=(b<M?.5*b*b/M:b>1-M?1-M-.5*(1-b)**2/M:b-M*.5)/(1-M);u.getPointAt(E,m),u.getTangentAt(E,g);let R=Math.atan2(g.x,g.z)+(w?Math.PI:0),A=R+Me(R,l.yaw)*(1-de.smoothstep(T,0,.36))+Me(R,d.yaw)*(1-de.smoothstep(p-T,0,.36));return{x:m.x,z:m.z,yaw:A,distance:l.distance+(w?2-E:E)*h,walk:Math.min(1,b/M,(1-b)/M)}}return{duration:p,sample:_}}function s0(n,e,t,i,s,r,o){let a={role:n,seat:e,target:t,other:i,stay:s,start:r,delay:r-Ji(o,r)},c=hf(a);if(c)return a.arrive=r+c.duration,a.leave=a.arrive+(s?18:5.1),a.end=a.leave+c.duration,a}function df(n,e){return!!n&&e>=n.start&&e<n.end}Re();Qt();Se();var{cos:r0,sin:o0,hypot:pf}=Math,Ki=(n,e)=>pf(n.x-e.x,n.z-e.z);function mf(n){let e=n.map(([t,i])=>new D(t,0,i));return e.length===2?new bn(...e):new Ee(e,!1,"catmullrom",.255)}function a0({actor:n,actors:e,role:t,seat:i},s,r){let o=t==="corgi",a=He.filter(g=>Ce(n.x,n.z,g)<18),c=e.filter(Boolean).map(g=>({...g,r:.61}));r&&c.push({...r,r:1});function l(g,_){return(o?_<121.65:pf(g,_)<8.76)||c.some(y=>pf(g-y.x,_-y.z)<y.r)?!1:!Pe(g,_,.322,a)}function f(g,_){let y=Math.ceil(Ki(g,_)/.114);for(let x=1;x<y;x++){let w=x/y;if(!l(g.x+(_.x-g.x)*w,g.z+(_.z-g.z)*w))return!1}return!0}let u=[];function d(g,_){l(g,_)&&u.push({x:g,z:_})}o&&(d(25.035,126.063),d(24.3,126.19),d(23.245,126.15),d(21.73,126.43));for(let g of c)for(let _=0;_<8;_++){let y=_*Math.PI/4;d(g.x+r0(y)*(g.r+.26),g.z+o0(y)*(g.r+.26))}function h(g,_){if(f(g,_))return[[g.x,g.z],[_.x,_.z]];let y=[g,...u,_],x=y.length-1,w=y.map(()=>1/0),T=[],b=[];for(w[0]=0;;){let E=1/0,R=-1;for(let A=0;A<y.length;A++)!b[A]&&w[A]<E&&(R=A,E=w[A]);if(R<0)return;if(R===x)break;b[R]=!0;for(let A=1;A<=x;A++){if(b[A])continue;let C=w[R]+Ki(y[R],y[A])+.17;C<w[A]&&f(y[R],y[A])&&(w[A]=C,T[A]=R)}}let M=[];for(let E=x;E!=null;E=T[E])M.unshift([y[E].x,y[E].z]);for(let E=0;E<3;E++){let R=mf(M);if(R.getSpacedPoints(Math.ceil(R.getLength()/.065)).every(A=>l(A.x,A.z)))return M;for(let A=M.length-1;A>0;A--){let[C,v]=M[A],[S,I]=M[A-1];M.splice(A,0,[(C+S)/2,(v+I)/2])}}}function p(g,_){let y=n.face+_;return{x:n.x+g*o0(y),z:n.z-g*r0(y),yaw:-y}}let m=i?-1:1;if(l(s.x,s.z))for(let g of[0,.31,-.31,.65,-.65]){let _=p(1.65,g);if(!l(_.x,_.z)||Ki(s,_)<.32)continue;let y=h(_,s);if(y)for(let x of o?[3.24,2.92,3.84,4.56,2.58]:[5.83,4.69,6.83,5.19,3.73])for(let w of[.216,-.216,0,.45,-.45,.72,-.72]){let T=p(x,m*w);if(!l(T.x,T.z)||Ki(T,s)<1.28||!f(p(1.11,m*w),T))continue;let b=h(s,T),M=b&&h(T,_);if(M)return{chase:b,carry:M,home:y,pickYaw:T.yaw,offer:_.yaw}}}}pe();Ie();var{sin:Jb,cos:Kb,atan2:c0}=Math,ma=Object.fromEntries([...We,ei].filter(n=>n.dog).map(n=>[n.role,n])),Pt=de.smoothstep,gf=new WeakMap;function f0(n){if(!gf.has(n)){let e=u0(n.role,n.start-n.delay)[n.role];gf.set(n,{from:e,arcs:[n.chase,n.carry,n.home].map(mf)})}return gf.get(n)}function u0(n,e){return n==="corgi"?{corgi:sn(ma.corgi,e+uf)}:ti(e,1).points}function h0(n,e){let{role:t,seat:i,t:s,start:r,actor:o,events:a}=e;if(n.fetch?.end>s)return{error:ma[n.fetch.role].name+"\u8FD8\u5728\u6361\u7403\uFF0C\u7B49\u5B83\u8DD1\u56DE\u6765\u518D\u6254\u5427\u3002"};let c=a.visits?.[t==="corgi"?"corgi":"spaniel"];if(c?.end>s)return{error:"\u5C0F\u72D7\u6B63\u5728\u548C\u65C5\u5BA2\u78B0\u722A\uFF0C\u7B49\u5B83\u56DE\u6765\u518D\u6254\u5427\u3002"};let l=Ji(c,r),f=u0(t,l),u=a0(e,f[t],f[t==="spaniel"?"husky":"spaniel"]);if(!u)return{error:"\u524D\u9762\u6CA1\u6709\u8DB3\u591F\u7684\u7A7A\u5730\uFF0C\u8F6C\u5411\u5F00\u9614\u7684\u96EA\u5730\u518D\u8BD5\u8BD5\u5427\u3002"};let d={role:t,seat:i,start:r,delay:r-l,origin:ca(o),...u},{arcs:[h,p,m]}=f0(d),g=_=>.51+_.getLength()/2.78;return d.release=r+.55,d.land=d.release+.62+Ki(o,h.getPointAt(1))*.051,d.pick=Math.max(d.land+.26,d.release+g(h))+.32,d.drop=d.pick+.41+g(p)+.32,d.end=d.drop+1.03+g(m),n.fetch=d,{text:ma[t].name+"\u8FFD\u7740\u96EA\u7403\u8DD1\u53BB\u5566\uFF01",duration:1.12}}var xf=new D,yf=new D,_f=new D;function vf(n,e,t,i,s,r,o){let a=i-t,c=de.clamp(e-t,0,a),l=a-c,f=.27,u=(c<f?.5*c*c/f:l<f?a-f-.5*l*l/f:c-f*.5)/(a-f),d=de.clamp(u,0,1),h=.31/n.getLength();n.getPointAt(d,xf),n.getPointAt(Math.max(0,d-h),yf),n.getPointAt(Math.min(1,d+h),_f);let p=c0(_f.x-yf.x,_f.z-yf.z),m=p+Me(p,s)*(1-Pt(c,0,.38))+Me(p,r)*(1-Pt(l,0,.38));return{x:xf.x,z:xf.z,yaw:m,walk:Math.min(1,c/f,l/f),distance:o+d*n.getLength()}}function pa(n,e){let{arcs:[t,i,s],from:r}=f0(n),o;e<n.pick?o=vf(t,e,n.release,n.pick-.32,r.yaw,n.pickYaw,0):e<n.drop?o=vf(i,e,n.pick+.41,n.drop-.32,n.pickYaw,n.offer,t.getLength()):o=vf(s,e,n.drop+1.03,n.end,n.offer,r.yaw,t.getLength()+i.getLength());let a=Pt(e,n.pick-.32,n.pick)-Pt(e,n.pick,n.pick+.41)+Pt(e,n.drop-.32,n.drop)-Pt(e,n.drop,n.drop+.42),c=Pt(e,n.start,n.release)*(1-Pt(e,n.release,n.land)),l=Pt(e,n.drop+.36,n.drop+.71)*(1-Pt(e,n.drop+.71,n.drop+1.12)),f=c0(n.origin.x-o.x,n.origin.z-o.z);return o.action={fetch:!0,dip:a,carrying:e>=n.pick&&e<n.drop,distance:o.distance,watch:c,proud:l,glance:c*de.clamp(Me(o.yaw,f),-.71,.71)},o}function d0(n,e){let{y:t,z:i}=Ap(n,e.action.dip,e.walk,e.distance),s=ma[n].size;return{x:e.x+s*i*Jb(e.yaw),y:ve(e.x,e.z)+s*t,z:e.z+s*i*Kb(e.yaw)}}function l0(n,e){let t=n.origin,i=d0(n.role,pa(n,n.pick)),s=de.clamp((e-n.release)/(n.land-n.release),0,1);return{x:t.x+(i.x-t.x)*s,y:t.y+(i.y-t.y)*s+4.905*(n.land-n.release)**2*s*(1-s),z:t.z+(i.z-t.z)*s}}function p0(n,e){let t=e?.fetch,i=n.t;if(!t||i<t.start||i>=t.end)return;let{role:s,seat:r,start:o,release:a,land:c,pick:l,drop:f,end:u}=t,d=pa(t,i);s!=="corgi"&&(n.dogs=ti(o-t.delay,1),n.dogs.stage="fetch",Object.assign(n.points,n.dogs.points),n.dogs.points[s]=d),n.points[s]=d;let h=i<a?"ready":i<c?"throw":i<l-.32?"chase":i<l+.41?"pick":i<f-.32?"carry":i<f+1.03?"drop":"home",p=i<l?l0(t,i):d0(s,i<f?d:pa(t,f));p.radius=i<a?0:.111*(1-Pt(i,u-.65,u)),n.fetch={role:s,seat:r,start:o,release:a,land:c,pick:l,drop:f,end:u,stage:h,ball:p,carrying:d.action.carrying},Object.defineProperty(n.fetch,"route",{value:t})}rn();Re();Tn();rn();pt();Xc();var{PI:iI,sin:sI,cos:rI}=Math;var{PI:m0,sin:Qb,cos:dI,atan2:eM}=Math;var g0=[{role:"hare",name:"\u96EA\u56E2",start:[-8.661,-99.94],end:[-7.556,-100.723],height:.43,size:1,radius:.28,line:"\u96EA\u56E2\u628A\u8033\u6735\u7AD6\u5F97\u9AD8\u9AD8\u7684\u3002"},{role:"robin-station",name:"\u7AD9\u53F0\u7684\u7EA2\u80F8\u9E1F",start:[22.828,120.88,1.266],end:[22.549,121.658,.058],height:.249,size:1.02,radius:.184,line:"\u5B83\u6B63\u597D\u5947\u5730\u6B6A\u5934\u770B\u7740\u5C0F\u6A58\u3002"},{role:"robin-bakery",name:"\u9762\u5305\u623F\u7684\u7EA2\u80F8\u9E1F",start:[-5.194,104.697,1.299],end:[-5.575,103.809,.058],height:.249,size:1,radius:.184,line:"\u5B83\u5728\u96EA\u91CC\u627E\u9762\u5305\u5C51\u3002"},{role:"robin-lake",name:"\u6E56\u7554\u7684\u7EA2\u80F8\u9E1F",start:[55.32,-28.803,1.269],end:[56.023,-29.464,.058],height:.249,size:1,radius:.184,line:"\u7FC5\u8180\u6296\u843D\u4E86\u4E00\u5C0F\u64AE\u65B0\u96EA\u3002"},{role:"robin-plaza",name:"\u5E7F\u573A\u7684\u7EA2\u80F8\u9E1F",start:[8.238,15.697,1.298],end:[7.272,16.714,.058],height:.249,size:1.08,radius:.184,line:"\u7EA2\u80F8\u9E1F\u5531\u4E86\u77ED\u77ED\u7684\u4E09\u58F0\u3002"}];function x0(n,e,t=!1){let i=n.role==="hare",s=i?6.48:9.231,r=t?0:Math.floor(e/s),o=t?0:e-r*s,a=r%2!==0,c=a?n.end:n.start,l=a?n.start:n.end,f=i?.74:n.role==="robin-station"?-.621:n.role==="robin-plaza"?-1.33:n.role==="robin-bakery"?2.28:1.48,u=eM(l[0]-c[0],l[1]-c[1]),d=ie(s-(i?.958:1.236),s,o),h=i?d*2:d,p=h%1,m=i?4*p*(1-p):Qb(m0*d),g=i?(Math.floor(h)+ie(.053,.959,p))*.5:d,_=ie(.12,.64,o)*(1-ie(s-1.763,s-1.14,o)),y=i?.176*m:(c[2]-.058)*(1-g)+(l[2]-.058)*g+.762*m,x=o<.64?u+m0:u,w=t?f:x+Me(x,f)*_;return{x:c[0]+(l[0]-c[0])*g,z:c[1]+(l[1]-c[1])*g,yaw:w,walk:m,lift:y,distance:h}}var pI=new vn(1,1,9);Ts();ea();la();hr();var mr=[...We.map(n=>n.role==="child"?$e[0]:n),...g0,ws,$e[1],ei];function y0(){let n=new Map;return(e,t)=>{let{spaniel:i,corgi:s}=t.visits??{},r=aa(e),o=nn(e),a=df(i,e)?Math.min(1,(e-i.start)*5,(i.end-e)*5):0,c=ti(Ji(i,e),a),l={...r.points,...o.points,...c.points};a&&(c.stage="visit");for(let u of[i,s]){if(u?.fetch||!df(u,e))continue;let d=u.role;n.get(d)?.start!==u.start&&n.set(d,{...hf(u),start:u.start});let h=n.get(d).sample(e,u);l[d]={...h,visit:!0}}mr.forEach((u,d)=>{if(l[u.role])return;let h=(u.role==="corgi"?Ji(s,e):e)+d*23.174;l[u.role]=u===ws?{x:u.start[0],z:u.start[1],yaw:u.yaw,walk:0,distance:0}:u.height?x0(u,h):sn(u,h)});let f={t:e,street:r,kids:o,dogs:c,points:l};return t.play&&(qp(f,t.play),p0(f,t.play),Qp(f,t.play)),f}}vt();var tM=new Map(mr.map(n=>[n.role,n])),bf=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),nM=new Set(["child","pippin"]);function _0(n,e,t,i,s,r){let o=[new Map,new Map],a=e.play={hands:[[],[]]},c=d=>e.pair?.start!=null||n.eve?.pose(d)||n.yard?.view()?.drafts?.[d]||n.festival?.locks();function l(d,h){let p=h0(a,h);if(!p.error){let m=a.fetch,g=m.role==="corgi"?"corgi":"spaniel";e.visits[g]={role:g,start:m.start,end:m.end,delay:m.delay,fetch:!0}}return p}function f(d){let h=a.relay;if(!h)return;let{seat:p,role:m}=h,g=n.peers[p],_=t(),y=_[p],x=s(d),w=!y||bf(y,h.origin)>1.35||c(p);if(!w&&a.fetch.end>x)return;delete a.relay;let T;if(!w&&bf(y,i(x,e).points[m])<=11.6){let b=x+.12;T=l(a,{role:m,actor:y,actors:_,t:x,start:b,seat:p,events:e}),T.error||(a.hands[p]=[{seat:p,op:"fetch",role:m,actor:y,start:b,end:b+T.duration}])}r(),g?.ready&&(!T||T.error)&&g.send({type:"interaction",text:T?.error||"\u8FD9\u4E00\u68D2\u5148\u7559\u5230\u4E0B\u6B21\u5427"})}function u(d,h,p){let{role:m,op:g,id:_,choice:y=""}=h,{seat:x}=d,w=o[x];if(!me(_))return;if(w.has(_))return d.send(w.get(_));function T(N,z=!1){let B={type:"interaction",id:_,text:N,ok:z};w.size>=64&&w.delete(w.keys().next().value),w.set(_,B),d.send(B)}let b=tM.get(m),M=t(),E=M[x];if(!b||typeof y!="string"||y.length>20||!E)return T("\u5148\u8D70\u5230\u8857\u574A\u8EAB\u8FB9\u5427");if(c(x))return T("\u5148\u7ED3\u675F\u624B\u4E0A\u7684\u4E8B\u5427");if(a.relay?.seat===x)return g!=="cancel"?T("\u5148\u53D6\u6D88\u63A5\u529B\uFF0C\u518D\u8BD5\u5176\u4ED6\u52A8\u4F5C\u5427"):(delete a.relay,r(),T("\u5DF2\u53D6\u6D88\u63A5\u529B",!0));let R=s(p),A=R+.12,C=i(R,e),v=C.points[m];if(!v||bf(E,v)>11.6)return T("\u9760\u8FD1\u4E00\u70B9\u518D\u8BD5\u8BD5");let S;if((g==="build"||g==="throw")&&nM.has(m)&&(S=Xp),g==="fetch"&&b.dog&&(S=l),(g==="hello"||g==="talk")&&!b.dog&&!b.height&&(S=Kp),!S)return T("\u6362\u4E00\u4E2A\u52A8\u4F5C\u8BD5\u8BD5");let I=a.hands[x].filter(N=>N.end>R);if(I.some(N=>N.end>A))return T("\u7B49\u624B\u91CC\u7684\u52A8\u4F5C\u505A\u5B8C\u5427");if(g==="fetch"&&a.fetch?.seat!==x&&a.fetch?.end>R)return a.relay={seat:x,role:m,origin:E},r(),T("\u4E0B\u4E00\u68D2\u4EA4\u7ED9\u4F60\u548C"+b.name+"\uFF01",!0);if(g==="fetch"&&a.relay)return T("\u7B49\u540C\u4F34\u6254\u5B8C\u8FD9\u4E00\u68D2\u5427");let k=S(a,{op:g,role:m,choice:y,seat:x,actor:E,actors:M,t:R,start:A,frame:C,events:e,name:n.data.players[x].name});if(k.error)return T(k.error);let U=k.start??A;I.push({seat:x,op:g,role:m,actor:E,start:U,end:U+(k.duration??1.12)}),a.hands[x]=I,r(),T(k.text,!0)}return{interact:u,tick:f}}vt();Se();Ie();import{randomBytes as lM}from"node:crypto";Ie();var{atan2:iM,sin:Sf,cos:Tf,hypot:sM,min:Ef,max:Af,sqrt:rM,PI:Mf}=Math,bt=(n,e)=>sM(n.x-e.x,n.z-e.z),Cf=(n,e)=>iM(Sf(e-n),Tf(e-n)),gr=(n,e,t)=>n+(e-n)*t;function wf(n){return n=Af(0,Ef(1,n)),n*n*(3-2*n)}var Rn={hold:.5,hug:.71,five:.57,carry:.94,snow:0},Rf=n=>n==="carry"?.91:.58;function If(n,e,t){return{x:gr(n.x,e.x,t),z:gr(n.z,e.z,t),face:n.face+Cf(n.face,e.face)*t,place:n.place}}var ga=(n,e,t)=>n.map((i,s)=>If(i,e[s],t));function xa(n){return{x:(n[0].x+n[1].x)*.5,z:(n[0].z+n[1].z)*.5}}function ya(n,e,t,i,s,r,o=3.6){let a={hold:.874,hug:.502,five:.832,carry:.425,snow:o}[n],c=n!=="hold"&&n!=="carry",l=n==="hold"?s+t*Mf/2:n==="carry"?s+Mf:s;return r.map((f,u)=>{let d=u===e?-1:1;return{x:i.x+d*a*.5*Sf(l),z:i.z-d*a*.5*Tf(l),face:u!==e&&c?s+Mf:s,place:f.place}})}function _a(n,e,t){if(n!=="hug"&&n!=="carry")return t;let i=t[e],s=i.face;return t.map((r,o)=>{let a=n==="hug"?o===e?-.207:.207:o===e?0:-.465;return{...r,x:r.x+Sf(s)*a,z:r.z-Tf(s)*a}})}function Pf(n,e){if(!n||n.start==null)return null;let{from:t,approach:i,start:s,kind:r,meet:o,ready:a,release:c,end:l}=n;if(e<s)return ga(t,a,wf((e-i)/(s-i)));if(c!=null&&e>=c)return ga(n.poses,n.landing,wf((e-c)/(l-c)));if(e<s+Rn[r])return ga(a,o,wf((e-s)/Rn[r]));let f=n.history;if(f?.length&&e<n.at){let u=(h,p,m)=>{let g=ga(h,p,m);return ya(r,n.lead,n.side,xa(g),g[n.lead].face,g)},d=f[0];for(let h of f){if(h.at>=e)return h===d?h.poses:u(d.poses,h.poses,(e-d.at)/(h.at-d.at));d=h}return u(d.poses,n.poses,(e-d.at)/(n.at-d.at))}return n.poses}var v0=n=>nf(n,.24,1.09,.515);function kf(n,e){let{from:t,release:i}=n,s=n.to={x:e.x,y:ve(e.x,e.z)+.86,z:e.z},r=Ef(1.12,.49+.05*bt(t,s));n.at=i+r;let o=(s.y-t.y)/r+4.905*r,a=t.y-ve(s.x,s.z)-.099;n.land=i+(o+rM(Af(0,o*o+19.62*a)))/9.81}function b0(n,e){let{from:t,to:i,release:s,at:r,land:o,impact:a}=n,c=Af(0,Ef(a??o,e)-s),l=r-s,f=c/l;return{x:gr(t.x,i.x,f),z:gr(t.z,i.z,f),y:gr(t.y,i.y,f)+4.905*c*(l-c)}}Se();Ie();var{abs:xr,atan2:M0,cos:w0,hypot:Lf,min:Ma,max:yr,PI:va}=Math,ba=n=>ve(n.x,n.z),oM=(n,e)=>!Pe(n.x,n.z,.32,e);function wa(n,e,t,i=.32){let s=yr(1,Math.ceil(bt(n,e)/.068));for(let r=1;r<=s;r++){let o=r/s;if(Pe(n.x+o*(e.x-n.x),n.z+o*(e.z-n.z),i,t))return!1}return!0}function Df(n,e,t,i,s){return t.some(r=>!oM(r,s))?!1:n==="snow"?!0:!(xr(ba(t[0])-ba(t[1]))>.116||!wa(t[0],t[1],s,.21)||(n==="carry"||n==="hug")&&(!i.every((r,o)=>wa(t[o],r,s))||xr(ba(i[e])-ba(i[1-e]))>.125))}function aM(n,e){let t=n[0].x-n[1].x,i=n[0].z-n[1].z,s=e[0].x-e[1].x-t,r=e[0].z-e[1].z-i,o=Ma(1,yr(0,-(t*s+i*r)/(s*s+r*r||1)));return Lf(t+o*s,i+o*r)<Ma(.505,Lf(t,i)-.01)}function S0(n,e,t,i){let s=n[t],r=n[1-t],o=bt(s,r),a=o>.025?M0(r.x-s.x,s.z-r.z):s.face,c=e==="hold"||e==="carry"?s.face:a,l=xa(n),f=e==="snow"&&o>=2.65?[0]:[0,.45,-.45,.91,-.91,va/2,-va/2,va];for(let u of f){let d=c+u,h=w0(a-d-va/2)>=0?1:-1,p=ya(e,t,h,l,d,n,o>=2.65?o:3.6),m=_a(e,t,p);if(aM(n,m)||!Df(e,t,p,m,i)||!n.every((_,y)=>wa(_,m[y],i)))continue;let g=yr(...n.map((_,y)=>bt(_,m[y])));return{meet:p,ready:m,side:h,duration:.36+g/1.62}}}function T0(n,e,t,i){let{kind:s,lead:r,side:o,poses:a}=n,{vx:c,vz:l}=e;if(Ma(1,Lf(c,l))<.025)return;let u=s==="carry"?1.185:1.72,d=a[r].face,h=M0(c,-l),p=Cf(d,h),m=(s==="carry"?2.72:3.68)*t,g=yr(-m,Ma(m,p)),_=u*t*yr(0,w0(p)),y=u*t*.7,x=xa(a);for(let[w,T,b]of[[c*_,l*_,g],[0,0,g],[c*y,l*y,0],[c*y,0,0],[0,l*y,0]]){if(xr(b)+xr(w)+xr(T)<1e-5)continue;let M=ya(s,r,o,{x:x.x+w,z:x.z+T},d+b,a),E=_a(s,r,M);if(!Df(s,r,M,E,i)||!a.every((A,C)=>wa(A,M[C],i)))continue;let R=a.map((A,C)=>If(A,M[C],.5));if(Df(s,r,R,_a(s,r,R),i))return{dest:M,landing:E}}}var Uf=new Map([["hold","\u7275\u624B"],["hug","\u62E5\u62B1"],["five","\u51FB\u638C"],["carry","\u80CC\u7740\u901B"],["snow","\u6253\u96EA\u4ED7"]]),E0=n=>n==="hold"||n==="carry",_r={vx:0,vz:0,until:0},{min:A0,max:vr,hypot:cM,atan2:fM}=Math,uM=new Map([["yard",["take","undo","agree","visit"]],["memories",["invite","pose"]],["festival",["play","start","pass","swap","fire","yes"]],["ride",["check"]],["reveal",["ready"]],["eve",["up"]],["keepsake",["return","enter"]],["greeting",["ask","accept"]]]);function C0(n,e,t,i,s){e.pair=null;let r=_r,o=0,a=0,c=[new Map,new Map],l=new WeakMap,f=()=>n.data.players.map(A=>({...A.pose})),u=()=>n.yard?n.walls.concat(n.yard.solids()):n.walls,d=A=>{for(let C of n.peers)C?.ready&&C.send(A)},h=()=>!n.pair||n.peers.some(A=>!A?.ready)||i().some(A=>!A);function p(A){if(h())return"\u7B49\u4E24\u4F4D\u65C5\u5BA2\u90FD\u5230\u5C0F\u9547\u518D\u9080\u8BF7\u5427";if(n.greeting?.playing||n.festival?.locks()||n.keepsake?.split()||n.yard?.view()?.drafts?.some(Boolean)||n.data.players.some((C,v)=>n.eve?.pose(v)||C.pose.ski)||e.play?.hands.some(C=>C.some(v=>v.end>A))||Object.values(e.play?.chat??{}).some(C=>C.end>A))return"\u5148\u7ED3\u675F\u624B\u4E0A\u7684\u52A8\u4F5C\u518D\u4E00\u8D77\u73A9\u5427";if(bt(...f())>12)return"\u79BB\u5F97\u6709\u70B9\u8FDC\uFF0C\u5148\u8D70\u5230\u5F7C\u6B64 12 \u7C73\u4EE5\u5185\u5427"}function m(A){for(let[C,v]of A.entries()){let S=n.data.players[C].pose;S.x===v.x&&S.z===v.z&&S.face===v.face||(n.data.players[C].pose={x:v.x,z:v.z,face:v.face,place:v.place},n.dirty=!0)}}function g(A,C){let v=e.pair;v&&(e.pair=null,r=_r,v.start!=null&&(v.kind!=="snow"&&v.at>=v.start&&m(v.landing),d({type:"pairEnd",poses:f(),ticket:v.ticket,reason:A,jumpSeat:C})),s())}function _(A,C){if(A.start==null||C<A.start)return g("stop");if(A.release!=null&&A.release<=C)return;let v=Pf(A,C);if(A.release=C,A.end=C+Rf(A.kind),A.kind==="snow"){A.poses=A.landing=f();for(let S of A.shots)S.impact==null&&(S.hit=!1,S.impact=C,S.reason="stop")}else C<A.start+Rn[A.kind]&&(A.poses=v);A.speed=0,r=_r,s()}function y(A,C){let v=p(C);if(v)return v;let{kind:S,lead:I}=A,k=f(),U=S0(k,S,I,u());if(!U)return"\u4E2D\u95F4\u6709\u906E\u6321\uFF0C\u8D70\u5230\u540C\u4E00\u7247\u7A7A\u5730\u518D\u8BD5\u8BD5\u5427";let{side:N,ready:z,meet:B,duration:H}=U,Y=C+.12,K=Y+H,L=S==="five"?K+1.16:S==="hug"?K+2.42:null;Object.assign(A,{start:K,approach:Y,from:k,side:N,ready:z,meet:B,release:L,end:L==null?null:L+Rf(S),poses:B,landing:z,at:C,speed:0,meters:[0,0],history:[]}),o=a=C,r=_r,s()}function x(A,C,v){if(v<A.start)return"\u7B49\u4E24\u4EBA\u7AD9\u597D\u518D\u6254\u5427";if(A.shots.some(z=>z.seat===C&&v<z.start+1.46))return"\u518D\u56E2\u4E00\u9897\u96EA\u7403\u5427";let S=f(),I=S[C],k=S[1-C];if(bt(I,k)>12||bt(I,k)<1.2)return"\u8BF7\u548C\u540C\u4F34\u4FDD\u6301 1.2 \u5230 12 \u7C73\u7684\u8DDD\u79BB";I.face=fM(k.x-I.x,I.z-k.z);let U=v+.12,N={seat:C,start:U,release:U+.55,actor:I,from:v0(I),hit:null,impact:null};kf(N,k),A.shots=[...A.shots,N].slice(-4),s()}function w(A,C,v){let S=t(v),I=A.seat,{op:k,kind:U,id:N,ticket:z}=C,B=e.pair;if(k==="move"){if(!B||B.start==null||!E0(B.kind)||B.lead!==I||B.release!=null||z!=null&&z!==B.ticket)return;let{vx:K,vz:L}=C;if(!Number.isFinite(K)||!Number.isFinite(L))return;let W=vr(1,cM(K,L));r={vx:K/W,vz:L/W,until:S+.3};return}if(!me(N))return;let H=c[I];if(H.has(N))return A.send(H.get(N));function Y(K,L=!1){let W={type:"interaction",id:N,ok:L,text:K};H.size>=64&&H.delete(H.keys().next().value),H.set(N,W),A.send(W)}if(k==="invite"){if(!Uf.has(U))return Y("\u6362\u4E2A\u52A8\u4F5C\u8BD5\u8BD5");if(B)return Y("\u8FD9\u6B21\u540C\u884C\u8FD8\u6CA1\u7ED3\u675F");let K=p(S);return K?Y(K):(n.greeting?.clear(),e.pair={kind:U,lead:I,ticket:lM(12).toString("hex"),expires:S+30,start:null,release:null,end:null,shots:[]},s(),Y("\u5DF2\u9080\u8BF7\u540C\u4F34\u4E00\u8D77"+Uf.get(U),!0))}if(!B||z!=null&&z!==B.ticket)return Y("\u8FD9\u6B21\u9080\u8BF7\u5DF2\u7ECF\u7ED3\u675F");if(B.start==null&&S>=B.expires)return g("expired"),Y("\u9080\u8BF7\u5DF2\u8FC7\u671F");if(k==="stop"||k==="decline"&&B.start==null&&I===B.lead)return _(B,S),Y("\u597D\uFF0C\u5148\u505C\u4E00\u4E0B",!0);if(B.start==null){if(I===B.lead||z!==B.ticket)return Y("\u7B49\u540C\u4F34\u56DE\u5E94\u9080\u8BF7\u5427");if(k==="decline")return g("declined"),n.peers[B.lead]?.send({type:"interaction",text:"\u540C\u4F34\u60F3\u5148\u901B\u4E00\u901B"}),Y("\u4E0B\u6B21\u518D\u4E00\u8D77\u73A9\u5427",!0);if(k!=="accept")return Y("\u5148\u56DE\u5E94\u9080\u8BF7\u5427");let K=y(B,S);return K?(g("blocked"),Y(K)):Y("\u4E00\u8D77"+Uf.get(B.kind)+"\u5427",!0)}if(B.release!=null)return Y("\u8FD9\u4E2A\u52A8\u4F5C\u8FD8\u6CA1\u7ED3\u675F");if(k==="throw"&&B.kind==="snow"){let K=x(B,I,S);return Y(K??"\u96EA\u7403\u98DE\u8FC7\u53BB\u5566",!K)}return k==="swap"&&B.kind==="hold"?B.lead!==I?Y("\u8BF7\u8BA9\u5E26\u8DEF\u7684\u540C\u4F34\u4EA4\u63A5"):S<B.start+Rn.hold||B.speed>.025?Y("\u505C\u7A33\u4E86\u518D\u6362\u4EBA\u5E26\u8DEF\u5427"):(B.lead=1-B.lead,B.side*=-1,r=_r,s(),Y(B.lead===I?"\u73B0\u5728\u6362\u4F60\u5E26\u8DEF":"\u73B0\u5728\u7531\u540C\u4F34\u5E26\u8DEF",!0)):Y("\u5148\u7ED3\u675F\u8FD9\u6B21\u540C\u884C\u5427")}function T(A,C){let v=!1,S=f(),I=u();A.poses=S;for(let U of A.shots){if(C<U.release||U.impact!=null)continue;let N=S[1-U.seat],z=l.get(U);z==null&&(kf(U,N),z=U.release,v=!0);let B=A0(C,U.land),H=vr(1,Math.ceil((B-z)/.009));for(let Y=1;Y<=H;Y++){let K=z+(B-z)*Y/H,L=b0(U,K),W=ve(L.x,L.z),ee=Pe(L.x,L.z,.1,I),P=ee&&I.some(V=>V.kind===ee&&Ce(L.x,L.z,V)<.1&&V.h&&L.y>W+V.h+.1),F=bt(N,L)<.396&&L.y>=W+.14&&L.y<=W+1.58;if(ee&&!P||F||L.y<=W+.1||K>=U.land){U.impact=K,U.hit=!!(F&&(!ee||P)),U.reason=U.hit?"player":ee&&!P?"wall":"ground",v=!0;break}}l.set(U,B)}let k=A.shots.filter(U=>U.impact==null||C<U.impact+.78);k.length!==A.shots.length&&(A.shots=k,v=!0),v&&s()}function b(A,C){let v=A.poses,S=A.speed,I=A.at,k=A0(.16,vr(0,C-vr(o,A.start+Rn[A.kind])));if(A.speed=0,C<=r.until&&k>0){let U=Math.ceil(k/.04),N=u();for(let z=0;z<U;z++){let B=T0(A,r,k/U,N);if(!B)break;B.dest.forEach((H,Y)=>{A.meters[Y]+=bt(A.poses[Y],H)}),A.poses=B.dest,A.landing=B.landing}A.speed=vr(...v.map((z,B)=>bt(z,A.poses[B])))/k}A.at=C,(S||A.speed)&&(A.history.push({at:I,poses:v}),A.history.length>5&&A.history.shift(),m(A.poses),(C-a>=.075||!A.speed||!S)&&(a=C,e.actors=i(),d({type:"neighbour",pair:A,actors:e.actors})))}function M(A){let C=e.pair;if(!C)return;let v=t(A);if(h())return g("left");if(C.start==null){v>=C.expires&&g("expired");return}if(C.end!=null&&v>=C.end)return C.at=v,g("done");v<C.start+Rn[C.kind]||C.release!=null?(C.at=v,m(Pf(C,v))):(o<C.start+Rn[C.kind]&&m(C.meet),E0(C.kind)?b(C,v):(C.at=v,T(C,v))),o=v}function E(A,C,v){let S=e.pair;if(!S)return!1;if(uM.get(C.type)?.includes(C.op)||C.type==="act"&&["ring","cat"].includes(C.kind))return g("activity"),!1;if(S.start==null)return!1;if(C.type==="motion"){let I=t(v);return S.kind!=="snow"||I<S.start||S.release!=null?!0:(S.shots.some(k=>I>=k.release&&k.impact==null)&&T(S,I),S.shots.some(k=>k.seat===A.seat&&I>=k.start&&I<k.release))}return C.type==="interact"||C.type==="neighbour"?(A.send({type:"interaction",id:C.id,ok:!1,text:"\u5148\u7ED3\u675F\u540C\u884C\u518D\u627E\u8857\u574A\u5427"}),!0):!1}function R(A){let C=e.pair;return!C||C.start==null||C.at<C.start||!["carry","hug"].includes(C.kind)?A:{...A,players:A.players.map((v,S)=>({...v,pose:C.landing[S]}))}}return{act:w,tick:M,finish:g,block:E,snapshot:R}}var Sa=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),hM=new Set(mr.map(n=>n.role));function R0(n,e,t=!1,i=!1,s=!1){let r={waves:{},visits:{},actors:[],cat:-100},o=y0(),a,c=0,l=!0;function f(x){return a??=x,Math.max(0,x-a)*.001}function u(){return n.peers.map((x,w)=>{if(!x?.ready||n.data.reveal&&!x.inTown)return null;let{x:T,z:b,face:M}=n.data.players[w].pose;return{x:T,z:b,face:M}})}function d(x=!0){r.actors=u(),l=!1;for(let w of n.peers)w?.ready&&w.send(x?{type:"neighbour",scene:r}:{type:"neighbour",actors:r.actors})}function h(x,w,T){Number.isFinite(w.sent)&&(r.actors=u(),x.send({type:"chime",sent:w.sent,at:f(T)*1e3,scene:r}))}function p(x,{op:w,role:T},b){if(!x.ready||b-(x.calledAt??-1/0)<150)return;let M=x.seat,E=u(),R=E[M];if(!R)return;let A=f(b),C=A+.085;if(T==="tabby"&&w==="play"){Sa(R,{x:22.65,z:122.861})<.78&&C-r.cat>8.6&&(r.cat=C,d());return}if(!hM.has(T)||!["wave","call","come"].includes(w)||w!=="wave"&&!(T==="corgi"||T==="spaniel"))return;let S=o(A,r).points[T];if(Sa(S,R)>10.35)return;x.calledAt=b;let I=r.visits[T],k=r.play?.fetch;if(w!=="wave"&&k?.end>A&&T==="corgi"==(k.role==="corgi")){x.send({type:"interaction",text:"\u5B83\u8FD8\u5728\u6361\u7403\uFF0C\u7B49\u5B83\u8DD1\u56DE\u6765\u5427"});return}if(w!=="wave"&&(!I||I.end<=A)){let U=s0(T,M,R,E[1-M],w==="call",C,I);U&&(r.visits[T]=U)}else w==="call"&&I.seat===M&&I.stay&&I.leave>C&&Sa(I.target,R)<.15&&(I.leave=Math.max(I.leave,C+18),I.end=I.leave+I.arrive-I.start);r.waves[T]={start:C,seat:M,x:R.x,z:R.z},d()}function m(){if(_&&_.tick(e()),r.play?.relay&&g.tick(e()),!l||a==null)return;let x=e();if(x-c<80)return;c=x;let w=f(x),T=u(),b=!1;for(let M of Object.values(r.visits))M.fetch||M.leave<=w||!T[M.seat]||Sa(M.target,T[M.seat])<=1.327||(M.leave=Math.min(M.leave,Math.max(w+.12,M.arrive+.32)),M.end=M.leave+M.arrive-M.start,b=!0);d(b)}let g=t?_0(n,r,u,o,f,d):null,_=i?C0(n,r,f,u,d):null;return{act:p,hearBell:s?(x,w)=>{r.catBell={start:f(w)+.085,side:x.bell<2?-1:1,east:!!x.east},d()}:null,interact:g?.interact,duo:_,chime:h,tick:m,seconds:f,get paired(){return!!r.pair},changed(){l=!0}}}Pn();var Aa=[{x:0,z:10,kind:"gate"},{x:-11,z:2,kind:"gate"},{x:-19,z:-9,kind:"gate"},{x:-8,z:-17,kind:"turn"},{x:9,z:-12,kind:"turn"},{x:20,z:-1,kind:"lift",base:0},{x:10,z:12,kind:"lift",base:1}];var N0={join:3,turn:1.65,lift:2.6},F0=.69,O0=1.28,kn={jump:1.54,join:.82,turn:2.55,lift:4.3,solo:1.48},B0=1.41,V0=3.16,ri=(n,e=0,t=1)=>Math.max(e,Math.min(t,n));function qe(n){let e=ri(n);return e*e*(3-2*e)}function Ff(n,e,t){let i=e-n;return n+Math.atan2(Math.sin(i),Math.cos(i))*t}var es=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),Of=n=>n.ids;function Ca(n){if(n.route==="recital"||n.route==="dance"||n.index>=Aa.length)return null;let e=Aa[n.index],t=n.duo?e.kind:n.route==="skill"?e.kind==="lift"?"jump":e.kind:"solo";return{...e,kind:t,x:n.variant?-e.x:e.x,base:!n.duo||e.base==null?null:e.base^n.variant}}var G0=n=>n==="gate"?2.65:3.25;function Mr(n){let e=Of(n),t=n.people[e[0]],i=n.people[e.at(-1)];return{x:(t.x+i.x)/2,z:(t.z+i.z)/2}}function ts(n){return{x:n?1.12:-1.12,z:19,vx:0,vz:0,face:0,spin:null,solos:0,leads:0,flights:0}}function Ra(n){let e=qe(n/.67)*(1-qe((n-3.7)/.6)),t=qe((n-.57)/.83)*(1-qe((n-3.13)/.7)),i=.112*(Math.sin(Math.PI*ri(n/1.08))**2+Math.sin(Math.PI*ri((n-3.27)/1.03))**2);return{tuck:e,rise:t,dip:i,y:t*.615}}function Ia(n,e){let t=ri(e/n.duration);return n.kind==="turn"?Math.PI*4*qe(t)*n.sign:n.kind==="lift"?Math.PI*2*qe((e-.4)/3.55)*n.sign:0}var wr=.6,pM=20,ns=wr*pM*4,Sr=.34;var mM=[[4,"join"],[8,"turn"],[16,"lift",0],[20,"steady"],[28,"join"],[32,"lift",1],[36,"steady"],[44,"turn"],[52,"join"],[56,"turn"],[64,"lift",0],[68,"steady"],[76,"bow"]];function Bf(n=0){return mM.map(([e,t,i])=>{let s=i==null?null:i^n,r=e*wr,o=[0,1].map(a=>r+(s!=null&&a!==s?wr:0));return{n:e,kind:t,base:s,at:r,targets:o,until:Math.max(...o)+Sr,key:t==="turn"?"turn":t==="lift"?"alt":"tap"}})}var H0=[Bf(),Bf(1)],W0=Bf().map(n=>({...n,base:null,targets:[n.at],until:n.at+Sr}));function X0(n,e){let t=e.every(l=>typeof l=="number");if(!t)return{done:t,tech:0,harmony:0,points:0,label:"\u9519\u8FC7"};let i=e.map((l,f)=>l-n.targets[f]),s=Math.abs(i.length===1?i[0]:i[0]-i[1]),r=Math.max(...i.map(Math.abs)),o=30+Math.round(30*ri(1-(r-.09)/(Sr-.09))),a=Math.round(40*ri(1-(s-.075)/.36)),c=o+a;return{done:t,tech:o,harmony:a,points:c,gap:Math.round(s*1e3),label:c===100?"\u5B8C\u7F8E":c>=80?"\u5408\u62CD":"\u63A5\u4E0A\u4E86"}}function Tr(n,e){let t=n.move,i=t?e-t.at:0,s=2*Math.PI*e/ns,r=n.variant?-1:1,o=12*Math.sin(s)*r,a=-10*Math.cos(s*2);if(n.duo===!1)return n.people.map((m,g)=>g===n.ids[0]?{...m,x:o,z:a,face:Math.PI+.34*Math.sin(3*s)*r,vx:r*Math.PI*.5*Math.cos(s),vz:Math.PI*5/6*Math.sin(s*2)}:null);let c=n.linked?0:qe((e-(n.openAt??-2))/.9),l=t&&(t.kind==="join"||t.approach)?1-qe(i/(t.kind==="join"?.82:.5)):0,f=t?.kind==="lift"?Ra(i).tuck:0,u=.579+.57*Math.max(c,l)-.249*f,d=t?.kind==="lift"?2*Math.PI*t.sign*(.889*qe((i-.05)/1.91)+.111*qe((i-2.5)/1.56)):t?Ia(t,i):0,h=Math.PI+.34*Math.sin(s*3)*r*(1-.94*f)+d,p=h-(t?.base?-1:1)*f*Math.PI/2;return n.people.map((m,g)=>{let _=g?1:-1;return{...m,x:o+_*u*Math.cos(p),z:a+_*u*Math.sin(p),face:h,vx:r*Math.PI*.5*Math.cos(s),vz:Math.PI*5/6*Math.sin(s*2)}})}function q0(n,e,t){let i=n.duo===!1,s=n.ids[0],r=i?W0:H0[t],o=[-1,-1],a=i?"encore"+s:"recital";Object.assign(n,{route:"recital",variant:t,elapsed:0,limit:ns,people:[ts(0),ts(1)],total:r.length,index:0,linked:!1,move:null,serial:0,score:0,tech:0,harmony:0,hits:0,combo:0,streak:0,perfect:0,history:[],best:e.get(a)||0,pressed:[null,null]}),n.people=Tr(n,0);let c=-1,l=0,f=!1,u=-1,d=!1;function h(g,_){let y=X0(g,i?[n.pressed[s]]:n.pressed),{done:x,tech:w,harmony:T,points:b,label:M}=y;if(n.history.push({...y,kind:g.kind,base:g.base}),n.index++,n.pressed=[null,null],n.tech+=w,n.harmony+=T,n.score+=b,n.combo=x?n.combo+1:0,n.streak=Math.max(n.streak,n.combo),n.serial++,n.at=_,n.sound=x?"sync":"miss",n.note=M,f=!0,!x)return;if(n.hits++,b===100&&n.perfect++,g.kind==="steady"){i?n.move.landed=!0:n.move.steady=[!0,!0];return}if(i){n.move={kind:g.kind==="lift"?"jump":g.kind,at:_,duration:kn[g.kind]??1.85,sign:s?-1:1};return}let E=g.base??(n.index+t)%2;n.move={kind:g.kind,at:_,duration:kn[g.kind]??1.85,base:E,sign:E?-1:1,approach:!n.linked,steady:[!1,!1]},n.linked=!0}function p(g,_,y){if(d||y<0||y>=ns||_.round!==n.id||!n.ids.includes(g)||!Number.isSafeInteger(_.seq)||_.seq<=o[g])return;o[g]=_.seq;let x=r[n.index];!x||!["turn","tap","alt"].includes(_.action)||n.pressed[g]!=null||Math.abs(y-x.targets[i?0:g])>Sr||x.kind==="steady"&&n.move?.kind!==(i?"jump":"lift")||!i&&x.kind==="lift"&&x.base!==g&&!(typeof n.pressed[x.base]=="number"&&n.pressed[x.base]<y)||(n.pressed[g]=_.action===x.key?y:!1,f=!0,(i||n.pressed.every(w=>w!=null))&&h(x,y))}function m(g){if(d||g<0)return;let _=Math.floor(Math.min(g,ns)*60);for(;l<_;){let y=n.elapsed=++l/60,x=r[n.index];n.move&&y>=n.move.at+n.move.duration&&(n.move=null),x&&r[n.index]===x&&y>x.until&&h(x,y);let w=Math.floor(y/wr);[25,49,73].includes(w)&&u!==w&&!n.move&&(n.linked=!1,n.openAt=y,u=w)}if(g>=ns){d=!0,n.complete=!0,n.move=null;let y=n.score/n.total;return n.stars=y>=90?3:y>=70?2:y>=40?1:0,n.record=n.score>n.best,n.record&&(n.best=n.score,e.set(a,n.best)),"finish"}if(l-c>=2||f)return c=l,f=!1,n.people=Tr(n,n.elapsed),"progress"}return{input:p,update:m}}var Pa=1/60;function Z0(n,e){let t=42-e,i=29-e,s=Math.hypot(n.x/t,n.z/i);if(s<=1)return;n.x/=s,n.z/=s;let r=n.x/(t*t),o=n.z/(i*i),a=Math.max(0,n.vx*r+n.vz*o)/(r*r+o*o);n.vx-=r*a,n.vz-=o*a}function Y0(n,e,t,i,s){let r=Math.hypot(e,t),o=i/Math.max(1,r),a=1-Math.exp(-Pa*(r>.04?3.21:i===0?7.8:2.17));n.vx+=(e*o-n.vx)*a,n.vz+=(t*o-n.vz)*a,n.x+=Pa*n.vx,n.z+=Pa*n.vz,Z0(n,s),Math.hypot(n.vx,n.vz)>.29&&(n.face=Ff(n.face,Math.atan2(n.vx,-n.vz),1-Math.exp(-Pa*5.65)))}var j0=()=>({last:-1,seq:-1,x:0,z:0,act:null,since:-1,previous:null,active:-1});function $0(n,e,t,i){let s=e==="skill",r=e==="suite"||s,o=s||e==="practice",a=n.ids[0],c=Of(n),l=[j0(),j0()],f=o?e+a:e,u=["\u7532\u5EA7","\u4E59\u5EA7"];Object.assign(n,{route:e,variant:i,elapsed:0,limit:r?150:null,people:[ts(0),ts(1)],total:e==="dance"?0:Aa.length,index:0,linked:!1,pending:null,move:null,serial:0,best:t.get(f)||0,turns:0,jumps:0,lifts:0,perfect:0,sync:0,mirrors:0,score:0,history:[]});let[d,h]=n.people;o&&(n.people[a].x=0),s&&(n.people[1-a]=null);let p=0,m=-1,g=0,_,y;function x(S,I="pass"){n.note=S,n.sound=I,n.at=g,n.serial++}function w(S,I,k){if(k<0||I.round!==n.id||!n.ids.includes(S))return;let U=l[S];!Number.isSafeInteger(I.seq)||I.seq<=U.seq||![I.gas,I.edge].every(N=>Number.isFinite(N)&&Math.abs(N)<=1)||(U.x=I.edge,U.z=-I.gas,U.seq=I.seq,U.last=k,!U.act&&(U.previous!==I.action||k-U.since>=.135)&&["tap","alt","release"].includes(I.action)&&(U.act=U.previous=I.action,U.since=k))}function T(S,I,k){n.score+=I,S&&(n.history.push({kind:S.kind,t:+g.toFixed(2),base:S.base,points:I}),n.index++,n.index===n.total&&(y=g+.78)),x(k+"  +"+I,"sync")}let b=S=>S&&es(Mr(n),S)<=G0(S.kind);function M(S,I,k,U){let N=n.move={kind:S,base:I,at:g,duration:kn[S],sign:I?-1:1,tight:k<=.65,match:U?.kind===S,steady:[!1,!1]};S==="join"?(_={...Mr(n),vx:0,vz:0,face:Math.atan2(h.z-d.z,h.x-d.x)},N.from=n.people.map(z=>({x:z.x,z:z.z,face:z.face})),n.linked=!0,x("\u7275\u8D77\u624B\u4E86","sync")):(_.vx*=.1,_.vz*=.1,N.angle=_.face,x(S==="turn"?"\u53CC\u4EBA\u5706\u821E":u[I]+"\u6258\u8D77 \xB7 "+u[1-I]+"\u5C55\u7FC5","turn"))}function E(S,I){let k=n.people[S],U=Ca(n);if(y)return;if(s){let B=n.move;if(B){let Y=g-B.at;B.kind==="jump"&&I==="tap"&&Y>=F0&&Y<=O0&&!B.landed&&(B.landed=!0,x("\u7A33\u4F4F\u4E86\uFF01"));return}if(I==="release"||!U)return;if(U.kind==="gate"){x("\u6ED1\u8FC7\u706F\u95E8\u5373\u53EF","pass");return}if(!b(U)){x("\u5148\u6ED1\u8FDB\u91D1\u8272\u51B0\u82B1","miss");return}let H=U.kind==="jump";if(I!==(H?"alt":"tap")){x(H?"\u5728\u8FD9\u91CC\u8D77\u8DF3":"\u5728\u8FD9\u91CC\u65CB\u8F6C","miss");return}n.move={kind:U.kind,at:g,sign:S?-1:1,duration:H?kn.jump:kn.solo,landed:!1},k.vx*=.12,k.vz*=.12,x(H?"\u8D77\u8DF3 \xB7 \u7B49\u5F85\u91D1\u8272\u63D0\u793A":"\u71D5\u5F0F\u65CB\u8F6C","turn");return}if(I==="release"){if(o)return;if(n.pending){n.pending=null,x("\u5DF2\u53D6\u6D88\uFF0C\u968F\u65F6\u518D\u8BD5");return}if(n.move?.kind==="lift"){n.move.drop=!0,n.pending=null,x("\u843D\u51B0\u540E\u677E\u624B");return}n.linked=!1,n.move=null,n.pending=null,_=null;for(let B of n.people)B.vx=B.vz=0;x("\u5DF2\u677E\u624B \xB7 \u53EF\u4EE5\u5404\u81EA\u6ED1\u884C");return}if(n.move){let B=n.move,H=g-B.at;B.kind==="lift"&&!B.drop&&I==="tap"&&H>=B0&&H<=V0&&!B.steady[S]&&(B.steady[S]=!0,x(B.steady.every(Boolean)?"\u53CC\u4EBA\u7A33\u4F4F\uFF01":u[S]+"\u5DF2\u7A33\u4F4F","pass"));return}if(o||!n.linked&&I==="alt"){if(k.spin)return;k.spin={at:g,sign:l[S].x?Math.sign(l[S].x):S?1:-1,match:o&&b(U)},k.vx*=.15,k.vz*=.15;let B=n.people[1-S]?.spin;!o&&B&&g-B.at<=.65&&B.sign!==k.spin.sign?(n.mirrors++,n.score+=190,x("\u955C\u50CF\u72EC\u65CB  +190","sync")):x("\u71D5\u5F0F\u65CB\u8F6C","turn");return}if(n.people.some(B=>B.spin))return;let N=n.linked?I==="tap"?"turn":"lift":"join";if(N==="join"&&es(d,h)>5.5){x("\u518D\u9760\u8FD1\u4E00\u4E9B\uFF0C5.5 \u7C73\u5185\u53EF\u4EE5\u7275\u624B","miss");return}if(r&&N!=="join"){if(!U||U.kind!==N||!b(U)){x(U?.kind==="gate"?"\u7275\u624B\u4E00\u8D77\u6ED1\u8FC7\u706F\u95E8":"\u5148\u5230\u4EAE\u8D77\u7684\u82B1\u73AF\u91CC","miss");return}if(N==="lift"&&U.base!==S&&!n.pending){x("\u8FD9\u6B21\u7531"+u[U.base]+"\u5148\u6258\u8D77","miss");return}}let z=n.pending;if(!z){n.pending={kind:N,i:S,at:g,until:g+N0[N]},x(u[S]+"\u5DF2\u51C6\u5907","count");return}z.kind!==N||z.i===S||(n.pending=null,M(N,z.i,g-z.at,U))}function R(){let S=n.move,I=S?g-S.at:0,k=l[0],U=l[1],N=k.x+U.x,z=k.z+U.z,B=k.x*U.x+k.z*U.z>.36,H=Ca(n),Y=r&&H?.kind!=="gate"&&b(H),K=S||n.pending?0:Y?3.1:B?7.6:5.75;Y0(_,.66*N,.66*z,K,1.38),S&&S.kind!=="join"&&(_.face=S.angle+Ia(S,I));let L=S?.kind==="join"?qe(I/S.duration):1,W=S?.kind==="lift"?Ra(I).tuck:0,ee=.579-.249*W,P=_.face-(S?.base?-1:1)*W*Math.PI/2;for(let[F,V]of n.people.entries()){let O=F?1:-1,$=S?.from?.[F],G=O*ee*Math.cos(P),q=O*ee*Math.sin(P);V.x=($?.x||0)*(1-L)+(_.x+G)*L,V.z=($?.z||0)*(1-L)+(_.z+q)*L,V.face=$?Ff($.face,_.face,L):_.face,V.vx=_.vx,V.vz=_.vz}if(S&&I>=S.duration){if(n.move=null,S.kind==="turn")n.turns++,S.tight&&n.sync++,T(S.match?H:null,S.tight?320:240,S.tight?"\u5B8C\u7F8E\u53CC\u65CB":"\u53CC\u4EBA\u65CB\u8F6C");else if(S.kind==="lift"){if(S.drop){E(0,"release");return}let F=S.steady.every(Boolean);n.lifts++,n.people[S.base].leads++,n.people[1-S.base].flights++,F&&n.perfect++,T(S.match?H:null,F?500:300,F?"\u661F\u5149\u7A33\u843D":"\u6258\u4E3E\u843D\u51B0")}}else!S&&r&&H?.kind==="gate"&&b(H)&&l.every(F=>g-F.active<.62)&&Math.hypot(_.vx,_.vz)>.45&&T(H,180,"\u70B9\u4EAE\u706F\u95E8")}function A(S){let I=n.people[S],k=l[S],U=Ca(n),N=o&&b(U);if(Y0(I,k.x,k.z,I.spin||n.pending||n.move?0:N?3.8:6.35,1.12),s){let z=n.move;z&&g-z.at>=z.duration?(n.move=null,z.kind==="turn"?(n.turns++,T(U,300,"\u71D5\u5F0F\u65CB\u8F6C")):(n.jumps++,z.landed&&n.perfect++,T(U,z.landed?500:300,z.landed?"\u5B8C\u7F8E\u843D\u51B0":"\u8DF3\u8DC3\u843D\u51B0"))):N&&U.kind==="gate"&&g-k.active<.62&&Math.hypot(I.vx,I.vz)>.45&&T(U,180,"\u70B9\u4EAE\u706F\u95E8");return}I.spin&&g-I.spin.at>=kn.solo&&(I.solos++,I.spin.match&&T(U,180,"\u70B9\u4EAE\u51B0\u82B1"),I.spin=null)}function C(){n.elapsed=g,n.pending&&g>n.pending.until&&(n.pending=null,x("\u9519\u8FC7\u4E00\u62CD \xB7 \u53EF\u4EE5\u518D\u8BD5","miss"));for(let S of c){let I=l[S];(g-I.last>.48||y)&&(I.x=I.z=0),Math.hypot(I.x,I.z)>.13&&(I.active=g)}for(let S of n.ids)l[S].act&&(E(S,l[S].act),l[S].act=null);if(n.linked)R();else{for(let S of c)A(S);if(!o){let S=es(d,h);if(S<.85){let I=S?(h.x-d.x)/S:1,k=S?(h.z-d.z)/S:0;for(let[U,N]of n.people.entries()){let z=(U?1:-1)*(.85-S)/2;N.x+=z*I,N.z+=z*k,Z0(N,1)}}}}}function v(S){if(S<0)return;let I=Math.floor(60*Math.min(S,n.limit??1/0));for(;p<I&&(g=++p/60,C(),!(y&&g>=y)););if(y&&g>=y||n.limit&&g>=n.limit)return n.complete=n.index===n.total,n.stars=n.complete?s?1+n.perfect:r?1+ +(n.sync>0)+ +(n.perfect===2):3:0,n.elapsed=+g.toFixed(2),n.move=null,n.pending=null,n.record=n.complete&&n.score>n.best,n.record&&(n.best=n.score,t.set(f,n.best)),"finish";if(p-m>=2)return m=p,"progress"}return{input:w,update:v}}Xf();var is=1/60;function ln(n,e,t,i){n.note=t,n.at=e,n.cue=i,n.serial++}function sm(){return{gas:0,edge:0,last:-1,pressed:!1,seq:-1,cool:-1,pad:0,obstacle:0,marks:[],primed:!1}}function rm(n,e,t){n.slow=e+1.02,n.boost=0,n.v=Math.max(1.8,n.v*.32),n.hits++,ln(n,e,t,"miss")}function om(n,e,t,i,s,r){let o=(s+Math.sqrt(s*s+19.62*i))/9.81;n.flight={at:e,duration:o,h:i,turn:Math.abs(t.edge)>.15?Math.sign(t.edge):0,used:!1,perfect:!1},t.cool=e+o+.33,r&&n.jumps++,ln(n,e,r?t.primed?"\u5B8C\u7F8E\u8D77\u8DF3":"\u98DE\u8DC3\u8DF3\u53F0":n.flight.turn?"\u8F6C\u4F53 360\xB0":"\u8DC3\u8D77","jump")}function za(n,e,t){n.boost=Math.max(n.boost,e+t)}function _M(n,e,t,i,s){let r=n.people[e],o=Math.abs(Math.abs(r.x)-em)<=tm?Math.sign(r.x):0;if(t.marks[t.pad]={lane:o,t:i},!o||(r.pads++,za(r,i,1.65),ln(r,i,"\u52A0\u901F\u5E26","pass"),n.route!=="pair"))return;let a=s[1-e].marks[t.pad];if(a&&a.lane===-o&&Math.abs(a.t-i)<=1.6){n.sync++;for(let c of n.ids){let l=n.people[c];za(l,i,2.32),ln(l,i,"\u5206\u9053\u5408\u62CD \xD7 "+n.sync,"sync")}}}function vM(n,e,t,i){let s=n.people[e],r=i[e];if(s.done)return;t-r.last>.55&&(r.gas=r.edge=0);let o=s.flight;o&&t-o.at>=o.duration&&(o.perfect&&(s.clean++,za(s,t,1.95),ln(s,t,"\u7A33\u843D\u52A0\u901F","land")),s.flight=null);let a=s.d;if(!s.flight&&s.ramp<0&&(s.ramp=Er.findIndex(x=>s.d>=x.d-6&&s.d<x.d-.1&&Math.abs(x.x-s.x)<=x.w)),r.pressed)if(r.pressed=!1,s.flight&&!s.flight.used){let x=(t-s.flight.at)/s.flight.duration;s.flight.used=!0,s.flight.perfect=x>=.54,ln(s,t,x>=.54?"\u538B\u677F\u6210\u529F":"\u538B\u677F\u592A\u65E9",x>=.54?"turn":"miss")}else!s.flight&&s.ramp>=0?(r.primed=!0,ln(s,t,"\u84C4\u529B\u8D77\u8DF3","jump")):!s.flight&&t>=r.cool&&om(s,t,r,0,4.65,!1);let c=Q0(s.d),l=r.edge,f=s.boost>t,u=s.slow>t,d=(8.35+12*(ka(s.d)-.149)+Math.max(r.gas,0)*3.7+(f?3.25:0))*(u?.42:1),h=Math.max(0,-r.gas);s.brake=h;let p=Math.abs(l)*.57,m=(d*(1-h*.79)-s.v)*1.31-p;s.v=Nt(s.v+Nt(m,-10,6.6)*is,0,16.5);let g=-c*s.v*s.v*.51,_=l*(5.65+Math.min(1,s.v/9)*1.05)+g;if(s.side+=(_-s.side)*(1-Math.exp(-is*(s.flight?2.05:6.5))),s.edging+=(l-s.edging)*.155,s.x+=s.side*is,s.ramp>=0){let x=Er[s.ramp];s.x=Nt(s.x,x.x-x.w+.03,x.x+x.w-.03)}if(Math.abs(s.x)>6.7){let x=Math.sign(s.x);s.x=x*(6.7-.2),s.side=-x*2.4,u||rm(s,t,"\u64E6\u5230\u96EA\u5824")}let y=Math.max(.1,s.v-Math.abs(s.side)*.127);if(s.d+=is*y/Nt(1-c*s.x,.77,1.23),s.ramp>=0&&s.d>=Er[s.ramp].d){let x=Er[s.ramp];s.ramp=-1,om(s,t,r,x.h,4.52+x.h*.58+(r.primed?1.65:0),!0),r.primed&&za(s,t,1.78),r.primed=!1}for(;r.obstacle<La.length&&s.d>=La[r.obstacle].d;){let x=La[r.obstacle++];if(!(x.d<=a)&&!(Math.abs(x.x-s.x)>x.w+.16)){if(x.type==="log"&&nm(s,t)>.69){s.cleared++,ln(s,t,"\u8D8A\u8FC7\u6A2A\u6728","pass");continue}rm(s,t,x.type==="log"?"\u78B0\u5230\u6A2A\u6728":"\u649E\u5230\u96EA\u5CA9"),s.side=Math.sign(s.x-x.x||1)*3}}for(;r.pad<Da.length&&s.d>=Da[r.pad];)Da[r.pad]>a&&_M(n,e,r,t,i),r.pad++;s.d>=420&&(s.time=Math.round(100*(t-is+is*(420-a)/(s.d-a)))/100,s.d=420,s.done=!0,s.flight=null,s.side=s.v=s.edging=s.brake=0,ln(s,t,"\u51B2\u7EBF\uFF01","finish"))}function am(n,e,t){n.route=e,n.people=[Wf(0),Wf(1)],n.limit=105,n.total=420,n.sync=0,n.elapsed=0;let i=[sm(),sm()],s=e==="solo"?"solo"+n.ids[0]:e;n.best=t.get(s)??null;let r=0,o=-1;function a(l,f,u){if(u<0||f.round!==n.id||!n.ids.includes(l)||!Number.isSafeInteger(f.seq))return;let d=i[l];d.seq>=f.seq||![f.gas,f.edge].every(h=>Number.isFinite(h)&&Math.abs(h)<=1)||(d.gas=f.gas,d.edge=f.edge,d.seq=f.seq,d.last=u,d.pressed||=f.tap===!0)}function c(l){if(l<0)return;let f=Math.floor(60*Math.min(l,105));for(;r<f;){n.elapsed=++r/60;for(let d of n.ids)vM(n,d,n.elapsed,i);if(n.ids.every(d=>n.people[d].done))break}let u=n.ids.every(d=>n.people[d].done);if(u||r>=6300){let d=n.people[0].time,h=n.people[1].time;n.winner=e!=="race"||d===h?null:h==null||d!=null&&d<h?0:1,n.elapsed=u?Math.max(...n.ids.map(m=>n.people[m].time)):105;let p=e==="race"?Math.min(d??1/0,h??1/0):u?n.elapsed:1/0;return n.record=p<(n.best??1/0),n.record&&(t.set(s,p),n.best=p),n.complete=u,n.stars=u?e==="pair"?n.sync>=7?3:n.sync>=3?2:1:n.elapsed<42?3:n.elapsed<56?2:1:0,"finish"}if(r-o>=2)return o=r,"progress"}return{input:a,update:c}}var Ar=.54;function lm(n){let e=n.route==="recital"?Tr(n,n.elapsed):n.people,t=Mr({...n,people:e}),i=n.duo?(1-Ar)*(1-qe((es(...e)-2.4)/3.1)):0;return e.map(s=>s&&{...s,linked:n.linked,x:60+s.x*Ar+(s.x-t.x)*i,z:-48+s.z*Ar+(s.z-t.z)*i,vx:s.vx*Ar,vz:s.vz*Ar})}Ko();ji();Ie();var Na=.92,cm=.82,bM=1.49,fm=1.96,um=-13.6;var hm={ski:18,ice:11};function dm(n,e){return n.place===18&&Ld(n)?"ski":e&&Kn(n.x,n.z)>.58?"ice":""}function pm(n){let e=n?[2.1,3.76,2.7,4.52,2.15]:[2.2,4.13,1.93,4.15,2.3];return[-42.2,-35.7,-29.1,-22.7,-16.7].map((t,i)=>({z:t,lanes:[-46+e[i],-46-e[i]],jump:i===1||i===3,gold:(i+ +!!n)%2}))}function qf(n,e,t){let i=(e?1:-1)*(t?-1:1),s=[[4.9,-41.4],[9.5,-46.1],[10.1,-52.1],[6.32,-55.5],[2.65,-54.66],[.85,-51.6]];return n||s.push([-3.9,-55.45],[-9.2,-54],[-9.63,-47.14],[-5.73,-42.1],[0,-38]),s.map(([r,o],a)=>({x:60+i*r,z:o,spin:a%2===1||a===s.length-1}))}function mm(n,e,t){let i=t.x-e.x,s=t.z-e.z,r=Math.min(1,Math.max(0,((n.x-e.x)*i+(n.z-e.z)*s)/(i*i+s*s||1)));return Math.hypot(n.x-e.x-i*r,n.z-e.z-s*r)}function gm(n,e,t){if(!(e.z<n.z&&t.z>=n.z))return null;let i=e.x+(t.x-e.x)*(n.z-e.z)/(t.z-e.z);return n.lanes.findIndex(s=>Math.abs(s-i)<=bM)}var MM={yard:["take","undo","agree","visit"],memories:["invite","pose"],festival:["play","start","pass","swap","fire","yes"],ride:["check"],reveal:["ready"],eve:["up"],keepsake:["return","enter"],greeting:["ask","accept"],pair:["invite","accept"]},xm=()=>({index:0,hits:0,chain:0,max:0,points:0,marks:[],done:!1,spins:0,perfect:0}),wM=(n,e,t)=>Math.max(e,Math.min(t,n));function ym(n,e,t=!1,i=!1,s=!1){let r=new WeakMap,o=new Map,a=[null,null],c=[null,null],l=new Map,f=new Map,u=null,d=0,h=(P,F)=>n.peers[P]?.ready&&n.peers[P].send({type:"sport",...F}),p=P=>{h(0,P),h(1,P)},m=P=>n.life.seconds(P),g=P=>n.data.players[P].pose,_=()=>s||!!n.data.festival&&si(n.data.festival,"sled"),y=P=>dm(g(P),_()),x=[null,null],w=(P,F,V,O)=>s&&F==="ice"?op(g(P))||y(P)==="ice"&&x[P]?.duo===O&&x[P].route===V:y(P)===F;function T(P,F){a[F]=null,c[F]=null,s&&P.kind==="ice"&&(x[F]={duo:P.duo,route:!P.duo&&P.route==="recital"?"encore":P.route})}let b=P=>P.kind+(P.duo?"pair":P.ids[0]),M=(P,F)=>h(P,{op:"notice",text:F});function E(P,F=!1){return P.some(V=>!n.peers[V]?.ready||n.eve?.pose(V)||n.data.reveal&&!n.peers[V].inTown)?!1:!n.life.paired&&!n.greeting?.playing&&!n.festival?.locks()&&!n.festival?.hasOffer()&&!n.yard?.hasDraft(F?P[0]:null)&&!n.memories?.validInvite()}function R(P,F){for(let V of P.ids)h(V,{op:"update",run:P,event:F})}function A(P){u&&(u=null,p({op:"withdraw",text:P}))}function C(P,F,V){if(!s||!P.route||P.kind!=="ice"||g(F).place!==11)return;let{x:O,z:$,face:G}=lm(P)[F],q={place:11,x:O,z:$,face:Math.atan2(Math.sin(G),Math.cos(G))};return V&&(n.data.players[F].pose=q,n.dirty=!0,n.life.changed()),(V||!P.duo)&&!n.keepsake?.split()&&n.peers[1-F]?.send({type:"motion",pose:q,jump:V}),q}function v(P,F,V){if(P)for(let O of P.ids)a[O]=null,c[O]=null,h(O,{op:"stop",text:F,pose:O===V?void 0:C(P,O,!0)})}function S(P,F){let V=Ue(P,hm[F],!1,!0,!0,!0);return n.data.players[P].pose=V,n.peers[P].budget=.65,n.peers[P].movedAt=e(),n.memories?.skate(P,V,!0),n.keepsake?.split()||n.peers[1-P]?.send({type:"motion",pose:V,jump:!0}),n.dirty=!0,n.life.changed(),V}function I(P,F,V,O){let $=F.length===2,G={id:++d,kind:P,ids:F,duo:$,start:V+2.4,score:0,sync:0,mirrors:0,people:[xm(),xm()]},q=b(G),X=f.get(q)||0;if(O||f.set(q,X+1),G.variant=X%2,G.best=l.get(q)||0,G.limit=P==="ski"?30:$?48:60,G.total=P==="ski"?5:qf($,0,G.variant).length,O)if(P==="ice"){let J=$?O:O+F[0],re=f.get(J)||0;O==="recital"||O==="encore"?(G.start=V+3.6,r.set(G,q0(G,l,re%2))):r.set(G,$0(G,O,l,re%2)),f.set(J,re+1)}else G.start=V+3.4,r.set(G,am(G,O,o));for(let J of F)x[J]=null,a[J]=G,c[J]=null,s&&P==="ice"&&!$&&(G.people[1-J]=null),S(J,P);for(let J of F)h(J,{op:"start",run:G,pose:g(J)})}function k(P,F){let V=P.ids.map(q=>P.people[q]),O=V.every(q=>q.done);P.elapsed=Math.round(wM(F-P.start,0,P.limit)*100)/100;let $=V.every(q=>q.hits===P.total);P.timeBonus=O?Math.round(Math.max(0,(P.kind==="ski"?14:P.limit)-P.elapsed)*(P.kind==="ski"?30:6)):0,P.score+=P.timeBonus;let G=P.duo?P.sync>=3:P.kind==="ski"?V[0].perfect>=1:P.elapsed<38;P.stars=O?$&&G?3:V.every(q=>q.hits>=P.total-1)?2:1:0,P.record=P.score>P.best&&O,P.record&&l.set(b(P),P.score),P.best=l.get(b(P))||0;for(let q of P.ids)T(P,q),h(q,{op:"finish",run:P})}function U(P,F,V){P.people[F].points+=V,P.score+=V}function N(P,F,V,O,$,G,q=0){let X=P.people[F],J=P.people[1-F],re=X.index++,ue=O>=0;X.marks.push({lane:O,t:V,turn:q}),X.chain=ue?X.chain+1:0,X.max=Math.max(X.chain,X.max),ue&&X.hits++;let St=ue?100+25*(X.chain-1)+$:0;U(P,F,St);let Ne=P.duo&&J.marks[re],Fe=!!(ue&&Ne&&Ne.lane>=0&&Ne.lane!==O&&Math.abs(V-Ne.t)<=1.6),fs=!!(Fe&&q&&Ne.turn===-q&&Math.abs(V-Ne.t)<=.75);Fe&&(P.sync++,P.score+=240),fs&&(P.mirrors++,P.score+=160);let F1={i:F,j:re,label:G,points:St,sync:Fe,mirror:fs};P.kind==="ice"&&X.index===P.total&&(X.done=!0),R(P,F1),P.ids.every(O1=>P.people[O1].done)&&k(P,V)}function z(P,F,V,O,$,G){let q=P.people[F];if(q.done||P.duo&&q.index>P.people[1-F].index)return;let X=qf(P.duo,F,P.variant)[q.index],J=c[F]?.kind==="ice"&&$-c[F].at<=.39;(X.spin?!J:G)||mm(X,V,O)>fm||(X.spin&&q.spins++,N(P,F,$,F,X.spin?90:0,X.spin?"\u51B0\u4E0A\u65CB\u8F6C":"\u7A7F\u8FC7\u661F\u73AF",X.spin?c[F].turn:0))}function B(P,F,V,O,$){let G=P.people[F],q=pm(P.variant)[G.index],X=c[F];if(q){let J=gm(q,V,O);if(J!==null){let re=X?$-X.at:1/0,ue=re>=.055&&re<Na-.02&&X?.kind==="ski",St=!P.duo&&J===q.gold;ue&&J>=0&&(X.scored=!0,G.spins+=+!!X.turn);let Ne=ue&&J>=0&&X.clean;Ne&&G.perfect++;let Fe=(ue?(q.jump?180:70)+(X.turn?80:0):0)+(St?55:0)+(Ne?120:0);N(P,F,$,J,Fe,J<0?"\u6F0F\u95E8":ue?X.turn?"\u8F6C\u4F53 360\xB0":"\u817E\u7A7A\u8FC7\u95E8":St?"\u91D1\u65D7\u8FC7\u95E8":"\u7A7F\u8FC7\u65D7\u95E8",ue?X.turn:0)}}O.z>=um&&!G.done&&(G.done=!0,P.ids.every(J=>P.people[J].done)?k(P,$):R(P,{i:F,label:"\u51B2\u7EBF",points:0}))}function H(P){if(!u&&!a[0]&&!a[1])return;let F=m(P);u&&F>=u.until&&A("\u9080\u8BF7\u5DF2\u8FC7\u671F");for(let V of new Set(a))if(V)if(V.route){if(!E(V.ids,s&&V.kind==="ice"&&!V.duo)){v(V,V.kind==="ice"?"\u5DF2\u9000\u51FA\u82B1\u6ED1\u573A":"\u5DF2\u9000\u51FA\u957F\u96EA\u9053");continue}let O=r.get(V).update(F-V.start);if(O)for(let $ of V.ids){let G=O==="finish",q=G||!V.duo?C(V,$,G):null;G&&T(V,$),h($,{op:O,run:V,...G&&q?{pose:q}:{}})}}else F>=V.start+V.limit?k(V,F):E(V.ids,s&&V.kind==="ice"&&!V.duo)||v(V,"\u5DF2\u9000\u51FA\u6311\u6218")}function Y(P,F,V,O,$){let G=a[P],q=m(O);if(x[P]&&($||F.x!==V.x||F.z!==V.z)&&(x[P]=null),$||!y(P)&&G||u?.lead===P&&!w(P,u.kind,u.route,!0)){W(P,"\u5DF2\u7ECF\u79BB\u5F00\u8D5B\u9053",$);return}if(y(P)||(c[P]=null),!(!G||G.route||G.people[P].done||q<G.start)){if(q>=G.start+G.limit)return k(G,q);if(y(P)!==G.kind)return v(G,"\u5DF2\u9000\u51FA\u6311\u6218");G.kind==="ski"?B(G,P,F,V,q):z(G,P,F,V,q,!1)}}function K(P,F,V){let O=a[P],$=y(P),G=c[P];if(!$||n.life.paired||n.eve?.pose(P)||![-1,0,1].includes(F.turn)||$==="ice"&&!F.turn||(O?.id||0)!==F.round||O&&(V<O.start||O.people[P].done))return;let q=G?V-G.at:1/0;if(F.op==="land"){if($!=="ski"||!G||G.used||q>Na+.08)return;G.used=!0;let J=G.clean=q>=.48;O&&G.scored&&J?(O.people[P].perfect++,U(O,P,120),R(O,{i:P,label:"\u7A33\u7A33\u843D\u5730",points:120})):J||M(P,"\u538B\u677F\u592A\u65E9\u4E86\uFF0C\u4E0B\u6B21\u7B49\u91D1\u5708\u4EAE\u8D77");return}if(q<($==="ski"?Na+.12:cm+.11))return;let X=c[P]={at:V,turn:F.turn,kind:$};n.keepsake?.split()||h(1-P,{op:"trick",seat:P,trick:X}),$==="ice"&&O&&z(O,P,g(P),g(P),V,!0)}function L(P,F,V){H(V);let O=P.seat,$=m(V),G=a[O];if(F.op==="skiInput"||F.op==="iceInput"){G?.route&&F.op===(G.kind==="ice"?"iceInput":"skiInput")&&r.get(G).input(O,F,$-G.start);return}if(F.op==="trick"||F.op==="land")return!G?.route&&K(O,F,$);if(F.op==="leave"&&G&&F.round===G.id)return v(G,"\u5DF2\u7ED3\u675F\u672C\u8F6E\uFF0C\u53EF\u4EE5\u518D\u6765");if(F.op==="decline"&&u&&F.ticket===u.ticket)return A("\u5DF2\u6536\u8D77\u9080\u8BF7");if(F.op==="accept"&&u&&F.ticket===u.ticket&&O!==u.lead){if(!n.pair||!E([0,1])||!w(u.lead,u.kind,u.route,!0)||a[O]||a[u.lead])return A("\u5148\u56DE\u5230\u573A\u5730\uFF0C\u518D\u53D1\u9080\u8BF7");let{kind:re,route:ue}=u;return u=null,I(re,[0,1],$,ue)}if(!["solo","invite"].includes(F.op))return;let q=F.op==="solo",X=F.kind;if(!["ice","ski"].includes(X)||!w(O,X,F.route,!q))return M(O,s&&X==="ice"?"\u8BF7\u5148\u8D70\u5230\u51B0\u6E56\u68C0\u67E5\u7AD9\u67DC\u53F0":"\u5148\u5230\u96EA\u5761\uFF0C\u6216\u9001\u8FBE\u51B0\u978B\u518D\u4E0A\u51B0");if(u||G||!E([O],s&&q&&X==="ice"))return M(O,"\u8BF7\u5148\u7ED3\u675F\u5F53\u524D\u6D3B\u52A8\u6216\u9080\u8BF7");let J=F.route;if(s&&q&&X==="ice"&&J==="free")return x[O]=c[O]=null,h(O,{op:"skate",pose:S(O,X)});if(J!=null){if(X==="ice"){let re=q?J==="practice"||s&&["skill","encore"].includes(J):["dance","suite"].includes(J)||s&&J==="recital";if(!i||!re)return}else if(!t||!(q?J==="solo":["race","pair"].includes(J)))return}if(F.op==="solo")return I(X,[O],$,J);if(!n.pair||a[1-O]||!E([0,1]))return M(O,"\u7B49\u540C\u4F34\u7A7A\u95F2\u5E76\u56DE\u5230\u9547\u4E0A\u518D\u9080\u8BF7");u={kind:X,lead:O,ticket:++d,until:$+25,...J?{route:J}:{}},p({op:"invite",offer:u})}function W(P,F="\u540C\u4F34\u5DF2\u79BB\u5F00\uFF0C\u968F\u65F6\u53EF\u4EE5\u518D\u7EA6",V=!1){u&&A(F),v(a[P],F,V?P:void 0),c[P]=null,x[P]=null}function ee(P,F){(MM[F.type]?.includes?.(F.op)||F.type==="act"&&["ring","cat"].includes(F.kind))&&W(P,"\u5148\u5FD9\u624B\u91CC\u7684\u4E8B\uFF0C\u7A0D\u540E\u518D\u73A9")}return{move:Y,act:L,tick:H,leave:W,interrupt:ee,hold(P,F,V){let O=a[P];return!!(!V&&O&&(O.route||m(F)<O.start))}}}tf();Ko();Ts();var CM=n=>TM("sha256").update(n).digest("hex"),RM=()=>EM(16).toString("hex"),IM=1,ss=(n,e)=>Math.hypot(n.x-e.x,n.z-e.z),_m=n=>Number.isFinite(n)&&Math.abs(n)<100;function vm(n){let e=new AM(n);e.exec("CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL)");let t=e.prepare("SELECT snapshot FROM rooms WHERE id=?"),i=e.prepare("INSERT INTO rooms VALUES (?,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot");return{read(s){let r=t.get(s);return r?JSON.parse(r.snapshot):null},save(s){i.run(s.id,JSON.stringify(s))},close(){e.close()}}}function Fa(n,e){let{players:t,notes:i,revision:s}=n.data,r=n.peers.map(a=>!!a?.ready),o={revision:s,notes:i,pair:n.pair,...n.yard?.view(),...n.festival?.view(),...n.memories?.view(e),phase:n.data.town?.free?"free":n.data.town?.sample?"practice":i.length===6?"ticket":n.pair?"duet":t[1]?"pause":"wait",...n.eve?.view(e),...n.ride?.view(e),...n.reveal?.view(e),players:t.map((a,c)=>a&&{name:a.name,look:a.look,pose:n.eve?.pose(c)??a.pose,live:r[c]})};return n.keepsake?.project(o,e)??o}function Ft(n,e){n.memories&&(e=n.memories.prepare(e));try{n.store.save(n.life?.duo?.snapshot(e)??e)}catch{return!1}return n.data=e,n.dirty=!1,!0}function Ot(n,e){for(let t of n.peers)t&&t.send({type:"state",state:Fa(n,t.seat),ack:e?.peer===t?e.id:void 0})}function Yf(n){n.life?.changed(),n.pair=n.peers.every(e=>e?.ready)&&!n.keepsake?.split()?RM():null,Ot(n)}function xe(n,e,t){n.send({type:"error",code:e,id:t})}function PM(n,e,t,i){let s=e.seat,r=n.data,o=r.players[s];if(!me(t.id))return xe(e,"invalid");if(r.receipts.some(l=>l.id===t.id&&l.seat===s)){e.send({type:"state",state:Fa(n,s),ack:t.id});return}let a;if(t.kind==="dress"){let l=Bc(t);if(!l)return xe(e,"profile",t.id);let f=r.players.slice();f[s]={...o,...l},a={players:f}}else{if(r.town?.sample||r.town?.free||!n.pair||t.pair!==n.pair)return xe(e,"paused",t.id);if(a=sp(r,s,t,i),a.error)return xe(e,a.error,t.id);let l=o.pose,f=Jo(a.notes.at(-1).bell,t.east);if(t.east!==Sn(l)||(t.kind==="cat"?!np(l,0):ss(l,f)>.075))return xe(e,"range",t.id)}let c=[...r.receipts,{id:t.id,seat:s,kind:t.kind}];if(c.length>38&&c.splice(c.findIndex(l=>l.kind==="dress"),1),!Ft(n,{...r,...a,revision:r.revision+1,receipts:c}))return xe(e,"save",t.id);a.notes&&n.life?.hearBell?.(a.notes.at(-1),i),Ot(n,{peer:e,id:t.id})}function kM(n,e,t,i){let s=n.data.players[e.seat],r=s.pose,{x:o,z:a,face:c,place:l}=t;if(!Number.isInteger(l)||!Xi[l]&&!(n.advent&&l===Ss)&&!(n.life&&Yi[l-21])||l===16||!_m(c)||!Number.isFinite(o)||!Number.isFinite(a))return;let f=t.type==="place",u=f?Ue(e.seat,l,t.narrow===!0,!!n.festival,n.noel,!!n.sport,n.decor):r,d=Math.min(2,e.budget+Math.max(0,i-e.movedAt)*.007),h=ss(u,t),p={x:u.x,z:u.z},m=n.yard?n.walls.concat(n.yard.solids()):n.walls;if(l!==u.place||h>(f?.02:d)||Pe(o,a,.32,m)||h>.001&&Wn(p,o-u.x,a-u.z,!0,m)&&ss(p,t)>.075){e.send({type:"correct",pose:r});return}if(n.sport?.hold(e.seat,i,f))return;f&&n.life?.duo?.finish("place",e.seat),e.budget=f?.65:d-h,e.movedAt=i;let g={x:o,z:a,face:c,place:l};l===18&&t.ski&&(g.ski=!0),s.pose=g,n.dirty=!0,n.life?.changed(),n.memories?.skate(e.seat,g,f),n.sport?.move(e.seat,r,g,i,f);let _={};Number.isInteger(t.bell)&&t.bell>=0&&t.bell<4&&t.t>=0&&t.t<1&&Number.isFinite(t.t)&&ss(g,Jo(t.bell,Sn(g)))<.08&&(_.bell=t.bell,_.t=t.t),l===19&&Number.isFinite(t.watch)&&(_.watch=Math.max(0,Math.min(1,t.watch))),n.keepsake?.split()||n.peers[1-e.seat]?.send({type:"motion",pose:g,..._,jump:f})}function LM(n,e,t,i){let s=n.data.players[e.seat].pose;if(!_m(t.yaw)||!Number.isFinite(t.x)||!Number.isFinite(t.z)||ss(s,t)>1.3||i-e.printAt<75)return;e.printAt=i;let r={x:t.x,z:t.z,yaw:t.yaw};n.trails.push({seat:e.seat,mark:r,now:i}),n.trails.length>64&&n.trails.shift(),n.keepsake?.split()||n.peers[1-e.seat]?.send({type:"print",mark:r})}function bm(n,e=Date.now,t=null,i=!1,s=!1,r=!1,o=!1,a=!1,c=!1,l=!1,f=!1,u=!1,d=!1){let h=i?He.concat(oo,d?[Vc]:[]):He,p=new Map,m=t?.version??(t?2:IM);function g(b){if(p.has(b))return p.get(b);let M=n.read(b);if(!M)return null;if(M.version!==m)throw Error("version");return _(M)}function _(b){let M={data:b,store:n,pair:null,peers:[null,null],dirty:!1,trails:[],advent:i,walls:h,decor:d};return M.noel=c,s&&(M.life=R0(M,e,r,o,a)),l&&(M.sport=ym(M,e,f,u,d)),t?.greeting&&(M.greeting=t.greeting(M,e)),t&&(M.yard=t.yard(M,Ft,Ot)),t?.festival&&(M.festival=t.festival(M,Ft,Ot)),t?.memories&&(M.memories=t.memories(M,Ft,Ot)),t?.eve&&(M.eve=t.eve(M,Ft,Ot,e)),t?.reveal&&(M.reveal=t.reveal(M,Ft,Ot,e)),t?.ride&&(M.ride=t.ride(M,Ft,Ot,e)),t?.keepsake&&(M.keepsake=t.keepsake(M,Ft,Ot,Yf)),M}function y(b,M,E){if(M.protocol!==1)return xe(b,"version");if(!me(M.room))return xe(b,"missing");let R;try{R=g(M.room)}catch(I){return xe(b,I.message==="version"?"version":"save")}if(M.type==="check"){if(!R||R.data.players[1])return xe(b,R?"full":"missing");b.send({type:"open",...R.data.town?.free&&{free:!0}});return}if(M.type!=="board"||!me(M.secret)||![0,1].includes(M.seat))return xe(b,"invalid");let A=M.seat,C=CM(M.secret);if(!R){if(A!==0||!M.claim)return xe(b,"missing");let I=d&&t?.newTown&&M.claim.free===!0;R=_({version:m,id:M.room,revision:0,players:[null,null],notes:[],receipts:[],...t?.newFestival?{festival:t.newFestival()}:{},...t?.newMemories?{memories:t.newMemories()}:{},...t?.newEve?{eve:t.newEve()}:{},...t?{town:I?{...t.newTown(!1),free:!0}:t.newTown(M.claim.sample===!0)}:{}})}let v=R.data.players[A];if(M.vacantOnly&&R.peers[A])return xe(b,"full");if(v){if(v.hash!==C)return xe(b,M.claim?"full":"denied");let{pose:I}=v;if(R.life&&Yi[I.place-21]){let k=M.narrow===!0,U=Ue(A,I.place,!k);ss(I,U)<.001&&Math.abs(I.face-U.face)<.001&&(v.pose=Ue(A,I.place,k),R.dirty=!0)}}else{if(!M.claim)return xe(b,"denied");let I=Bc(M.claim);if(!I)return xe(b,"profile");let k=R.data.players.slice(),U=R.data.town?.free?Ue(A,5,!1,!0,c):M.narrow===!0?Ue(A,10,!0):A?Vp:Ue(A);if(k[A]={...I,hash:C,pose:U},!Ft(R,{...R.data,players:k,revision:R.data.revision+1}))return xe(b,"save")}p.set(M.room,R);let S=R.peers[A];S&&R.sport?.leave(A),S&&R.life?.duo?.finish("replaced"),Object.assign(b,{room:R,seat:A,ready:!1,movedAt:E,budget:.65,printAt:-1/0}),R.keepsake&&R.data.firstNight&&(b.inTown=M.inTown===!0),R.peers[A]=b,R.emptySince=null,S&&(R.keepsake?.leave(),R.reveal?.leave(),R.ride?.leave(),R.eve?.leave(A),R.memories?.leave(A),R.festival?.leave(E),R.yard?.leave(A),S.send({type:"replaced"}),S.close()),R.greeting?.clear(),R.pair=null,b.send({type:"boarded",state:Fa(R,A),seat:A,first:!v}),Ot(R)}function x(b,M){if(!M||typeof M!="object")return xe(b,"invalid");let E=e(),R=b.room;if(!R)return y(b,M,E);if(R.peers[b.seat]===b){if(M.type==="ready"&&!b.ready){b.ready=!0;for(let A of R.trails)A.seat!==b.seat&&E-A.now<18e3&&b.send({type:"print",mark:A.mark,age:(E-A.now)/1e3});Yf(R);return}if(b.ready){if(R.sport?.interrupt(b.seat,M),R.life&&M.type==="chime")return R.life.chime(b,M,E);if(!R.life?.duo?.block(b,M,E)){if(R.greeting){if(M.type==="greeting")return R.greeting.act(b,M);(M.type==="act"||M.type==="place")&&R.greeting.clear()}if(R.keepsake){if(M.type==="keepsake")return R.keepsake.act(b,M,E);if(R.keepsake.block(b,M))return}if(!(R.reveal?.block(b,M)||R.ride?.block(b,M)||R.eve?.block(b,M))){if(R.sport&&M.type==="sport")return R.sport.act(b,M,E);if(d&&R.life&&M.type==="spark"){let A=M.kind,C=b.seat,v=A==="off"||A==="wand";if(!v&&(!Number.isInteger(A)||A<0||A>5))return;let S=R.data.players[C].pose;if(!v&&Math.hypot(S.x,S.z)>=35)return;let I=v?"wandAt":"bloomAt";if(E-(b[I]??-1/0)<(v?220:4500))return;b[I]=E;let k={type:"spark",kind:A,seat:C,start:R.life.seconds(E)+.12};for(let U of R.peers)U?.ready&&U.send(k);return}if(R.life?.duo&&M.type==="pair")return R.life.duo.act(b,M,E);if(r&&R.life&&M.type==="interact")return R.life.interact(b,M,E);if(R.life&&M.type==="neighbour")return R.life.act(b,M,E);switch(M.type){case"reveal":if(R.reveal)return R.reveal.act(b,M,E);break;case"ride":if(R.ride)return R.ride.act(b,M,E);break;case"eve":if(R.eve)return R.eve.act(b,M,E);break;case"memories":if(R.memories)return R.memories.act(b,M,E);break;case"festival":if(R.festival)return R.festival.act(b,M,E);break;case"yard":if(R.festival?.locks())return b.send({type:"yard",...R.yard.view(),ack:M.id,error:"\u5148\u6682\u505C\u6311\u6218\u518D\u5EFA\u9020"});if(R.yard)return R.yard.act(b,M,E);break;case"place":case"motion":return kM(R,b,M,E);case"print":return LM(R,b,M,E);case"act":if(["ring","cat","dress"].includes(M.kind))return PM(R,b,M,E);break;case"sync":return b.send({type:"state",state:Fa(R,b.seat)})}xe(b,"invalid")}}}}}function w(b){if(b.yard?.expire(e()),b.dirty&&!Ft(b,b.data)){if(!b.failed)for(let M of b.peers)M&&xe(M,"checkpoint");b.failed=!0;return}if(b.failed){b.failed=!1;for(let M of b.peers)M?.send({type:"saved"})}b.peers.some(Boolean)?b.emptySince=null:(b.emptySince??=e(),(!b.life||e()-b.emptySince>6e4)&&p.delete(b.data.id))}function T(b){let M=b.room;!M||M.peers[b.seat]!==b||(M.peers[b.seat]=null,M.sport?.leave(b.seat),M.life?.duo?.finish("left"),M.greeting?.clear(),M.keepsake?.leave(),M.reveal?.leave(),M.ride?.leave(),M.eve?.leave(b.seat),M.memories?.leave(b.seat),M.festival?.leave(e()),M.yard?.leave(b.seat),Yf(M),w(M))}return{message:x,leave:T,tick(){for(let b of p.values())b.life?.tick(),b.greeting?.tick(),b.sport?.tick(e()),b.festival?.tick(e()),b.eve?.tick(e()),b.ride?.tick(e()),b.reveal?.tick(e())},flush(){for(let b of p.values())w(b)}}}import{isIP as DM}from"node:net";import{statSync as UM,accessSync as zM,constants as Mm}from"node:fs";import{join as NM}from"node:path";function FM(n){let{RAILWAY_VOLUME_MOUNT_PATH:e,RAILWAY_PUBLIC_DOMAIN:t}=n,i=Number(n.PORT);if(!t||!Number.isInteger(i)||i<1||i>65535)throw Error("\u7F3A\u5C11\u6709\u6548\u7684\u516C\u7F51\u57DF\u540D\u6216 PORT");if(e!=="/data"||!UM(e).isDirectory())throw Error("\u9700\u8981\u5C06\u6301\u4E45\u5377\u6302\u8F7D\u5230 /data");return zM(e,Mm.R_OK|Mm.W_OK),{host:"0.0.0.0",port:i,recital:!0,path:NM(e,"t43.sqlite"),domain:t}}function wm(n){if(!/^[a-z0-9][a-z0-9-]*\.up\.railway\.app$/.test(n))throw Error("\u65E0\u6548\u7684 Railway \u57DF\u540D");let e=new Map;function t(i,s,r){let o=Date.now(),a=i.headers["x-real-ip"],c=DM(a||"")?a:i.socket.remoteAddress,l=e.get(c);if(!l||o>=l.expires){if(e.size>=4096){for(let[f,u]of e)o>=u.expires&&e.delete(f);if(e.size>=4096)return!1}e.set(c,l={expires:o+6e4,open:0,create:0,page:0})}return++l[s]<=r}return{domain:n,accepts:i=>i.headers.host===n,socket:i=>i.headers.host===n&&i.headers.origin==="https://"+n&&t(i,"open",90),create:i=>t(i,"create",20),page:i=>t(i,"page",90)}}var il=z1(new URL("../",import.meta.url));function L3(){let n;return(e,t)=>{try{n??=ku(Gr(il,"assets/christmas.mp3"))}catch{return t.writeHead(404).end()}let i=n.length,s=e.headers.range;if(t.setHeader("Content-Type","audio/mpeg"),t.setHeader("Accept-Ranges","bytes"),!s)return t.writeHead(200,{"Content-Length":i}).end(n);let r=/^bytes=(\d*)-(\d*)$/i.exec(s);if(!r||!r[1]&&!r[2])return t.writeHead(416,{"Content-Range":"bytes */"+i}).end();let o=r[1]?Number(r[1]):Math.max(0,i-Number(r[2])),a=r[1]&&r[2]?Math.min(i-1,Number(r[2])):i-1;if(o>a)return t.writeHead(416,{"Content-Range":"bytes */"+i}).end();t.writeHead(206,{"Content-Range":`bytes ${o}-${a}/${i}`,"Content-Length":a-o+1}),t.end(n.subarray(o,a+1))}}async function N1({host:n="127.0.0.1",domain:e="",build:t=!1,recital:i=!1,rink:s=i,ridge:r=s,frost:o=r,hearth:a=o,solstice:c=a,noel:l=c,clay:f=l,together:u=f,play:d=u,life:h=d,advent:p=h,polish:m=p,fair:g=m,keepsake:_=g,preview:y=null,reveal:x=_,ride:w=x,eve:T=w,memories:b=T,festival:M=b,port:E=i?4216:s?4215:r?4214:o?4213:a?4212:c?4211:l?4210:f?4189:u?4188:d?4187:h?4186:p?4185:m?4183:g?4182:_?4181:x?4180:w?4179:T?4178:b?4177:M?4176:t?4175:4174,localInviteTest:R=!1,path:A=Gr(il,i?"data/t26.sqlite":s?"data/t25.sqlite":r?"data/t24.sqlite":o?"data/t23.sqlite":a?"data/t22.sqlite":c?"data/t21.sqlite":l?"data/t20.sqlite":f?"data/t19.sqlite":u?"data/t18.sqlite":d?"data/t17.sqlite":h?"data/t16.sqlite":p?"data/t15.sqlite":m?"data/t13.sqlite":g?"data/t12.sqlite":_?"data/t11.sqlite":x?"data/t10.sqlite":w?"data/t09.sqlite":T?"data/t08.sqlite":b?"data/t07.sqlite":M?"data/t06.sqlite":t?"data/t05.sqlite":"data/t04.sqlite"),delay:C=0}={}){let v=e?wm(e):null;if(!k3(n)||n==="0.0.0.0"!=!!v)throw Error("\u8BF7\u6307\u5B9A\u672C\u673A\u7684\u4E00\u4E2A IPv4 \u5730\u5740");if(v&&(!i||y||A===":memory:"))throw Error("\u7EBF\u4E0A\u7248\u9700\u8981\u72EC\u7ACB\u6301\u4E45\u5B58\u6863");if(y&&(g!==!!y.fair||!_||n!=="127.0.0.1"||A!==":memory:"||E===4181||E===4182||E===4183||E===4185||E===4186||E===4187||E===4188||E===4189||E===4190||E===4210||E===4211||E===4212||E===4213||E===4214||E===4215||E===4216||i!==!!y.recital||s!==!!y.rink||r!==!!y.ridge||o!==!!y.frost||a!==!!y.hearth||c!==!!y.solstice||l!==!!y.noel||f!==!!y.clay||u!==!!y.together||d!==!!y.play||h!==!!y.life||p!==!!y.advent||m!==!!y.polish))throw Error("\u6837\u672C\u53EA\u5728\u72EC\u7ACB\u7684\u672C\u673A\u5185\u5B58\u5E93\u4E2D\u6253\u5F00");if(i&&!s)throw Error("T26 \u9700\u8981 T25 \u51B0\u573A");if(s&&!r)throw Error("T25 \u9700\u8981 T24 \u51B0\u96EA\u73A9\u6CD5");if(r&&!o)throw Error("T24 \u9700\u8981 T23 \u51B0\u96EA\u73A9\u6CD5");if(o&&!a)throw Error("T23 \u9700\u8981 T22 \u89D2\u8272\u4E0E\u573A\u666F");if(a&&!c)throw Error("T22 \u9700\u8981 T21 \u706F\u5149\u4E0E\u6750\u8D28");if(c&&!l)throw Error("T21 \u9700\u8981\u65E5\u591C\u573A\u666F");if(l&&!f)throw Error("T20 \u9700\u8981\u9ECF\u571F\u8857\u574A\u623F\u95F4");if(f&&!u)throw Error("T19 \u9700\u8981\u53CC\u4EBA\u4E92\u52A8\u623F\u95F4");if(u&&!d)throw Error("T18 \u9700\u8981\u4E92\u52A8\u623F\u95F4");if(d&&!h)throw Error("T17 \u9700\u8981\u8857\u574A\u540C\u6B65\u623F\u95F4");if(h&&!p)throw Error("T16 \u9700\u8981\u5723\u8BDE\u96EA\u666F\u7248\u623F\u95F4");if(p&&!m)throw Error("T15 \u9700\u8981\u53CC\u7AEF\u6253\u78E8\u7248\u623F\u95F4");if(m&&!g)throw Error("T13 \u9700\u8981\u96C6\u5E02\u623F\u95F4");let S=ku(Gr(il,i?"output/\u96EA\u677E\u9547-T26.html":s?"output/\u96EA\u677E\u9547-T25.html":r?"output/\u96EA\u677E\u9547-T24.html":o?"output/\u96EA\u677E\u9547-T23.html":a?"output/\u96EA\u677E\u9547-T22.html":c?"output/\u96EA\u677E\u9547-T21.html":l?"output/\u96EA\u677E\u9547-T20.html":f?"output/\u96EA\u677E\u9547-T19.html":u?"output/\u96EA\u677E\u9547-T18.html":d?"output/\u96EA\u677E\u9547-T17.html":h?"output/\u96EA\u677E\u9547-T16.html":p?"output/\u96EA\u677E\u9547-T15.html":m?"output/\u96EA\u677E\u9547-T13.html":g?"output/\u96EA\u677E\u9547-T12.html":_?"output/\u96EA\u677E\u9547-T11.html":x?"output/\u96EA\u677E\u9547-T10.html":w?"output/\u96EA\u677E\u9547-T09.html":T?"output/\u96EA\u677E\u9547-T08.html":b?"output/\u96EA\u677E\u9547-T07.html":M?"output/\u96EA\u677E\u9547-T06.html":t?"output/\u96EA\u677E\u9547-T05.html":"output/\u96EA\u677E\u9547-T04.html")),I=ku(Gr(il,p?"assets/advent-platform.webp":m?"assets/platform.webp":"evidence/T03-rig/photo-platform-dusk.png"));A!==":memory:"&&I3(P3(A),{recursive:!0});let k=g?await Promise.resolve().then(()=>(Pu(),k1)):_?await Promise.resolve().then(()=>(Iu(),R1)):x?await Promise.resolve().then(()=>(Ru(),E1)):w?await Promise.resolve().then(()=>(Cu(),S1)):T?await Promise.resolve().then(()=>(Au(),w1)):b?await Promise.resolve().then(()=>(Eu(),M1)):M?await Promise.resolve().then(()=>(Fr(),l1)):t?await Promise.resolve().then(()=>(Ha(),Rm)):null,U=m?await Promise.resolve().then(()=>(D1(),L1)):k,N=vm(A),z=bm(N,Date.now,U,p,h,d,u,f,l,o,r,s,i),B=y?y(S,N):S,H=m?U1(B):null,Y=i&&L3(),K,L=new Sl.default({noServer:!0,maxPayload:4096,perMessageDeflate:!1});function W(O=null){let $=O?B.toString().replace("</head>",'<meta name="guest-only"></head>'):B,G=O?U1($):H,q=R3((X,J)=>{let re=v?.domain??X.socket.localAddress+":"+X.socket.localPort,ue=X.method==="GET"||v&&X.method==="HEAD";if(v&&ue&&X.url==="/healthz"&&(v.accepts(X)||X.headers.host==="healthcheck.railway.app"))return J.writeHead(200,{"Content-Type":"text/plain","Cache-Control":"no-store"}).end("ok");if(!ue||X.headers.host!==re)return J.writeHead(403).end();let St=(v?"wss://":"ws://")+re;if(J.setHeader("Cache-Control","no-store"),J.setHeader("Referrer-Policy","no-referrer"),J.setHeader("X-Content-Type-Options","nosniff"),J.setHeader("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' "+St+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"+(b?"; worker-src blob:":"")+(Y?"; media-src 'self'":"")),v){if(X.url.startsWith("/?")&&(X.url="/"),X.url==="/"&&!v.page(X))return J.writeHead(429,{"Retry-After":"60"}).end();(X.url==="/platform.png"||X.url==="/christmas.mp3")&&J.setHeader("Cache-Control","public, max-age=86400")}if(X.url==="/favicon.ico")return J.writeHead(204).end();if(Y&&X.url==="/christmas.mp3")return Y(X,J);if(X.url==="/platform.png")return J.writeHead(200,{"Content-Type":m?"image/webp":"image/png"}).end(I);if(X.url!=="/")return J.writeHead(404).end();H&&J.setHeader("Vary","Accept-Encoding");let Ne=H&&/(?:^|,)\s*gzip\s*(?:,|$)/i.test(X.headers["accept-encoding"]||"");Ne&&J.setHeader("Content-Encoding","gzip"),J.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}),J.end(Ne?G:$)});return q.on("upgrade",(X,J,re)=>{let ue=J.localAddress+":"+J.localPort;if(X.url!=="/station"||(v?!v.socket(X)||L.clients.size>=160:X.headers.host!==ue||X.headers.origin!=="http://"+ue)){J.destroy();return}L.handleUpgrade(X,J,re,St=>L.emit("connection",St,O,X))}),q}let ee=W(),P=i&&!y&&n==="127.0.0.1"?Oh(W,()=>ee.address().port,R?()=>"127.0.0.2":void 0):null;L.on("connection",(O,$,G)=>{$&&$.attach(O);let q=!0,X=100,J=Date.now(),re={send(ue){if(O.readyState===to.default.OPEN){if(O.bufferedAmount>131072)return O.terminate();O.send(JSON.stringify(ue))}},close(){O.close(4001)}};O.alive=!0,O.on("pong",()=>{O.alive=!0}),O.on("message",(ue,St)=>{let Ne=Date.now();if(X=Math.min(100,X+(Ne-J)*.06)-1,J=Ne,St||X<0)return O.close(1008);let Fe;try{Fe=JSON.parse(ue)}catch{return O.close(1007)}let fs=()=>{if(q){if($&&!re.room&&!$.allows(Fe,O))return re.send({type:"error",code:"missing"});if(Fe?.type==="sharing")return P&&!$?P.change(re,Fe.enabled===!0):re.send({type:"sharing",error:"\u8BF7\u5728\u5F00\u9547\u7684\u7535\u8111\u4E0A\u5F00\u542F\u9080\u8BF7\u3002"});if(v&&!re.room&&Fe?.type==="board"&&Fe.seat===0&&Fe.claim&&!v.create(G))return re.send({type:"error",code:"busy"});if(!v)return z.message(re,Fe);try{z.message(re,Fe)}catch{console.warn("Rejected a game message"),O.close(1008)}}};C?setTimeout(fs,C):fs()}),O.on("error",()=>O.terminate()),O.on("close",()=>{q=!1,P?.leave(re),z.leave(re)})}),await new Promise((O,$)=>{ee.once("error",$),ee.listen(E,n,()=>{K=n+":"+ee.address().port,O()})}).catch(O=>{throw N.close(),O});let F=M?setInterval(z.tick,40):null,V=setInterval(()=>{z.flush();for(let O of L.clients){if(!O.alive){O.terminate();continue}O.alive=!1,O.readyState===to.default.OPEN&&(O.ping(),O.send('{"type":"pulse"}'))}},2500);return{url:"http://"+K+"/",disconnect(){for(let O of L.clients)O.terminate()},async close(){clearInterval(V),clearInterval(F),P?.close();let O=new Promise($=>ee.close($));ee.closeAllConnections();for(let $ of L.clients)$.terminate();await new Promise($=>L.close($)),await O,z.flush(),N.close()}}}if(process.argv[1]&&Gr(process.argv[1])===z1(import.meta.url)){let n=M=>process.argv.find(E=>E.startsWith("--"+M+"="))?.split("=")[1],e=process.argv.includes("--t05"),t=process.argv.includes("--t06"),i=process.argv.includes("--t26"),s=i||process.argv.includes("--t25"),r=s||process.argv.includes("--t24"),o=r||process.argv.includes("--t23"),a=o||process.argv.includes("--t22"),c=a||process.argv.includes("--t21"),l=c||process.argv.includes("--t20"),f=l||process.argv.includes("--t19"),u=f||process.argv.includes("--t18"),d=u||process.argv.includes("--t17"),h=d||process.argv.includes("--t16"),p=h||process.argv.includes("--t15"),m=p||process.argv.includes("--t13"),g=m||process.argv.includes("--t12"),_=g||process.argv.includes("--t11"),y=_||process.argv.includes("--t10"),x=y||process.argv.includes("--t09"),w=x||process.argv.includes("--t08"),T=w||process.argv.includes("--t07"),b=await N1({recital:i,rink:s,ridge:r,frost:o,hearth:a,solstice:c,noel:l,clay:f,together:u,play:d,life:h,advent:p,polish:m,fair:g,path:process.argv.includes("--temporary")?":memory:":void 0,host:n("host"),build:e,eve:w,ride:x,reveal:y,keepsake:_,festival:t||T,memories:T,port:n("port")?Number(n("port")):void 0});console.log("\u96EA\u677E\u9547 \xB7 \u5E73\u5B89\u591C\u672B\u73ED\u8F66  "+b.url+"  \u6309 Ctrl+C \u505C\u8F66"),process.once("SIGINT",()=>b.close()),process.once("SIGTERM",()=>b.close())}export{FM as cloudOptions,N1 as serve};
