"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X, Camera, AlertCircle, Scan, Zap } from "lucide-react"

interface QRCodeScannerProps {
  onScan: (data: string) => void
  onClose: () => void
}

export function QRCodeScanner({ onScan, onClose }: QRCodeScannerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [error, setError] = useState<string>("")
  const [manualInput, setManualInput] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
    }
  }, [])

  const startCamera = async () => {
    try {
      setError("")
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setHasPermission(true)

        // بدء المسح التلقائي
        videoRef.current.onloadedmetadata = () => {
          startScanning()
        }
      }
    } catch (err) {
      console.error("Camera error:", err)
      setError("لا يمكن الوصول إلى الكاميرا. تأكد من منح الإذن للموقع.")
      setHasPermission(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsScanning(false)
  }

  const startScanning = () => {
    if (!videoRef.current || !canvasRef.current) return

    setIsScanning(true)
    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext("2d")

    if (!context) return

    const scanFrame = () => {
      if (!isScanning || !video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        if (isScanning) {
          requestAnimationFrame(scanFrame)
        }
        return
      }

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      // في التطبيق الحقيقي، يمكن استخدام مكتبة مثل jsQR هنا
      // للبساطة، سنحاكي عملية المسح

      requestAnimationFrame(scanFrame)
    }

    scanFrame()
  }

  const handleManualSubmit = () => {
    if (manualInput.trim()) {
      onScan(manualInput.trim())
    }
  }

  const simulateQRScan = () => {
    // محاكاة مسح QR code للاختبار
    const mockQRData = JSON.stringify({
      bookingId: "test-booking-id",
      bookingNumber: "NWZ12345678",
      customerName: "اختبار المسح",
      seats: ["A1", "A2"],
      totalPrice: 100,
      date: new Date().toLocaleDateString("ar-EG"),
    })
    onScan(mockQRData)
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl mx-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-0 shadow-2xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                <Scan className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  مسح QR Code
                </CardTitle>
                <CardDescription className="text-lg">وجه الكاميرا نحو رمز QR الخاص بالتذكرة</CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-10 w-10 p-0">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {hasPermission === null && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg text-gray-600 dark:text-gray-300">جاري تشغيل الكاميرا...</p>
            </div>
          )}

          {hasPermission === false && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <p className="text-red-600 dark:text-red-400 mb-6 text-lg">{error}</p>
              <div className="space-y-4">
                <Button onClick={startCamera} variant="outline" className="bg-white/50 backdrop-blur-sm">
                  <Camera className="w-4 h-4 ml-2" />
                  إعادة المحاولة
                </Button>
                <p className="text-sm text-gray-500">تأكد من منح الإذن للكاميرا في إعدادات المتصفح</p>
              </div>
            </div>
          )}

          {hasPermission === true && (
            <div className="space-y-6">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-80 object-cover rounded-2xl bg-black shadow-xl"
                />
                <canvas ref={canvasRef} className="hidden" />

                {/* Scanner Overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 bg-black/20 rounded-2xl"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-pink-500 rounded-2xl">
                    {/* Corner indicators */}
                    <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-pink-500 rounded-tl-lg"></div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-pink-500 rounded-tr-lg"></div>
                    <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-pink-500 rounded-bl-lg"></div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-pink-500 rounded-br-lg"></div>

                    {/* Scanning line */}
                    {isScanning && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent animate-pulse"></div>
                    )}
                  </div>

                  {/* Status indicator */}
                  <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-full px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${isScanning ? "bg-green-500 animate-pulse" : "bg-gray-400"}`}
                      ></div>
                      <span className="text-white text-sm font-medium">
                        {isScanning ? "جاري المسح..." : "في الانتظار"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <p className="text-lg text-gray-600 dark:text-gray-300">ضع رمز QR داخل الإطار المحدد للمسح التلقائي</p>

                {/* Test button for development */}
                <Button
                  onClick={simulateQRScan}
                  variant="outline"
                  className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 text-green-700 hover:from-green-100 hover:to-emerald-100"
                >
                  <Zap className="w-4 h-4 ml-2" />
                  اختبار المسح (للتطوير)
                </Button>
              </div>
            </div>
          )}

          {/* Manual Input Section */}
          <div className="border-t pt-6">
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">أو أدخل رقم الحجز يدوياً</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">في حالة عدم عمل الكاميرا أو وضوح الرمز</p>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <Label htmlFor="manual-input" className="sr-only">
                    رقم الحجز
                  </Label>
                  <Input
                    id="manual-input"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="أدخل رقم الحجز (مثال: NWZ12345678)"
                    className="h-12 text-lg"
                    onKeyPress={(e) => e.key === "Enter" && handleManualSubmit()}
                  />
                </div>
                <Button
                  onClick={handleManualSubmit}
                  disabled={!manualInput.trim()}
                  className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 px-8 h-12"
                >
                  بحث
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
