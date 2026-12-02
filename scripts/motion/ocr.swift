import Foundation
import Vision
import AppKit
// Native offline OCR. Paths and observation boxes only; no credentials/network.
let args=CommandLine.arguments
if args.count<3 { exit(2) }
let directory=URL(fileURLWithPath:args[1]);let output=URL(fileURLWithPath:args[2])
let files=(try FileManager.default.contentsOfDirectory(at:directory,includingPropertiesForKeys:nil)).filter{$0.pathExtension=="jpg"}.sorted{$0.lastPathComponent<$1.lastPathComponent}
var records:[[String:Any]]=[]
for file in files {
 let frame=Int(file.deletingPathExtension().lastPathComponent) ?? 0
 // 1fps for diagrams, 5fps for the two fast typography films.
 let interval=directory.lastPathComponent>="IMG_6581" ? 6:30
 if frame % interval != 0 { continue }
 autoreleasepool {
  let req=VNRecognizeTextRequest();req.recognitionLevel = .accurate;req.usesLanguageCorrection=false
  do {try VNImageRequestHandler(url:file,options:[:]).perform([req]);let texts=(req.results ?? []).compactMap{ ob -> [String:Any]? in guard let c=ob.topCandidates(1).first else{return nil};let b=ob.boundingBox;return ["text":c.string,"confidence":c.confidence,"bounds":[b.origin.x,1-b.origin.y-b.height,b.width,b.height]]};records.append(["frame":frame,"t":Double(frame)/30,"regions":texts])}catch{records.append(["frame":frame,"error":"recognition-failed"])}
 }
}
let data=try JSONSerialization.data(withJSONObject:records,options:[.prettyPrinted,.sortedKeys]);try data.write(to:output)
print("OCR: \(records.count) frames → \(output.lastPathComponent)")
