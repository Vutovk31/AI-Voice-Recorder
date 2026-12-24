// Build-time dependency only; never load executable code from a CDN.
import {pipeline,env} from '@huggingface/transformers';
env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=chrome.runtime.getURL('models/');env.backends.onnx.wasm.wasmPaths=chrome.runtime.getURL('vendor/');env.backends.onnx.wasm.numThreads=1;
export async function createEngine(device='wasm'){return pipeline('automatic-speech-recognition','Xenova/whisper-base',{device,dtype:'q8'})}