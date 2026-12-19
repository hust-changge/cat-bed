// Generate a high-contrast QR code offline with Apple's Core Image.
import Foundation
import CoreImage

guard CommandLine.arguments.count == 2,
      let filter = CIFilter(name: "CIQRCodeGenerator") else { exit(1) }
let url = CommandLine.arguments[1]
filter.setValue(Data(url.utf8), forKey: "inputMessage")
filter.setValue("Q", forKey: "inputCorrectionLevel")
guard let code = filter.outputImage else { exit(2) }
let padded = code.composited(over: CIImage(color: .white))
    .cropped(to: code.extent.insetBy(dx: -4, dy: -4))
let image = padded.transformed(by: CGAffineTransform(scaleX: 10, y: 10))
let context = CIContext(options: [.useSoftwareRenderer: true])
guard let png = context.pngRepresentation(of: image, format: .RGBA8,
                                        colorSpace: CGColorSpaceCreateDeviceRGB()) else { exit(3) }
FileHandle.standardOutput.write(png)
