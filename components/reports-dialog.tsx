"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Download, Calendar, TrendingUp, Users, DollarSign, Loader2 } from "lucide-react"
import { generateReport, exportReportToPDF, type ReportData } from "@/lib/reports"
import { toast } from "sonner"

interface ReportsDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function ReportsDialog({ isOpen, onClose }: ReportsDialogProps) {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    if (isOpen) {
      // تعيين التواريخ الافتراضية (آخر 30 يوم)
      const end = new Date()
      const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

      setEndDate(end.toISOString().split("T")[0])
      setStartDate(start.toISOString().split("T")[0])

      generateReportData()
    }
  }, [isOpen])

  const generateReportData = async () => {
    try {
      setLoading(true)
      const result = await generateReport(startDate, endDate)

      if (result.success && result.data) {
        setReportData(result.data)
      } else {
        toast.error("حدث خطأ في إنشاء التقرير")
      }
    } catch (error) {
      console.error("خطأ في إنشاء التقرير:", error)
      toast.error("حدث خطأ في إنشاء التقرير")
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = () => {
    if (reportData) {
      exportReportToPDF(reportData, `تقرير حجوزات حفلة النيروز - ${startDate} إلى ${endDate}`)
      toast.success("تم تصدير التقرير بنجاح")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            📊 تقارير الحجوزات
          </DialogTitle>
          <DialogDescription>تقرير شامل عن حجوزات حفلة النيروز مع الإحصائيات والتحليلات</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Date Range Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                فترة التقرير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <Label htmlFor="start-date">من تاريخ</Label>
                  <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="end-date">إلى تاريخ</Label>
                  <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <Button
                  onClick={generateReportData}
                  disabled={loading}
                  className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin ml-2" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    "إنشاء التقرير"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              <span className="ml-2 text-lg">جاري إنشاء التقرير...</span>
            </div>
          ) : reportData ? (
            <>
              {/* Export Button */}
              <div className="flex justify-end">
                <Button onClick={handleExportPDF} variant="outline" className="bg-white/50 backdrop-blur-sm">
                  <Download className="w-4 h-4 ml-2" />
                  تصدير التقرير
                </Button>
              </div>

              {/* Main Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-400 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{reportData.totalBookings}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي الحجوزات</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{reportData.approvedBookings}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">حجوزات مقبولة</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-400 rounded-full flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{reportData.totalRevenue}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي الإيرادات (جنيه)</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-400 rounded-full flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{reportData.attendanceRate.toFixed(1)}%</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">معدل الحضور</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Section Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>📍 إحصائيات الأقسام</CardTitle>
                  <CardDescription>تفاصيل الحجوزات والإيرادات لكل قسم</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reportData.sectionStats.map((section, index) => (
                      <div key={index} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-semibold text-lg">{section.sectionName}</h4>
                          <Badge variant="secondary">{section.occupancyRate.toFixed(1)}% إشغال</Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">المقاعد المحجوزة:</span>
                            <span className="font-bold ml-2">
                              {section.bookedSeats}/{section.totalSeats}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">الإيرادات:</span>
                            <span className="font-bold ml-2">{section.revenue} جنيه</span>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">معدل الإشغال:</span>
                            <span className="font-bold ml-2">{section.occupancyRate.toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${section.occupancyRate}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle>💳 إحصائيات طرق الدفع</CardTitle>
                  <CardDescription>توزيع الحجوزات حسب طريقة الدفع</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reportData.paymentMethodStats.map((method, index) => (
                      <div key={index} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-semibold">{method.method}</h4>
                          <Badge variant="outline">{method.count} حجز</Badge>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          إجمالي الإيرادات: <span className="font-bold text-green-600">{method.revenue} جنيه</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Daily Bookings Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>📈 الحجوزات اليومية</CardTitle>
                  <CardDescription>عدد الحجوزات والإيرادات لكل يوم</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {reportData.dailyBookings.slice(-10).map((day, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div>
                          <span className="font-medium">{new Date(day.date).toLocaleDateString("ar-EG")}</span>
                        </div>
                        <div className="flex gap-4">
                          <Badge variant="secondary">{day.bookings} حجز</Badge>
                          <Badge variant="outline">{day.revenue} جنيه</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Separator />

              {/* Summary */}
              <Card className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20">
                <CardHeader>
                  <CardTitle className="text-center">📋 ملخص التقرير</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-2">
                    <p className="text-lg">
                      تم إنشاء <strong>{reportData.totalBookings}</strong> حجز في الفترة المحددة
                    </p>
                    <p className="text-lg">
                      بإجمالي إيرادات <strong>{reportData.totalRevenue}</strong> جنيه
                    </p>
                    <p className="text-lg">
                      معدل الحضور الحالي: <strong>{reportData.attendanceRate.toFixed(1)}%</strong>
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                      تم إنشاء هذا التقرير في: {new Date().toLocaleString("ar-EG")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">لا توجد بيانات لعرضها</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
