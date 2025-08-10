import { supabase } from "./supabase"

export interface ReportData {
  totalBookings: number
  approvedBookings: number
  pendingBookings: number
  rejectedBookings: number
  totalRevenue: number
  attendanceRate: number
  sectionStats: Array<{
    sectionName: string
    totalSeats: number
    bookedSeats: number
    revenue: number
    occupancyRate: number
  }>
  dailyBookings: Array<{
    date: string
    bookings: number
    revenue: number
  }>
  paymentMethodStats: Array<{
    method: string
    count: number
    revenue: number
  }>
}

export async function generateReport(
  startDate?: string,
  endDate?: string,
): Promise<{ success: boolean; data?: ReportData; error?: any }> {
  try {
    // إعداد التواريخ
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const end = endDate || new Date().toISOString()

    // جلب إحصائيات الحجوزات الأساسية
    const { data: bookings, error: bookingsError } = await supabase
      .from("bookings")
      .select("*")
      .gte("created_at", start)
      .lte("created_at", end)

    if (bookingsError) throw bookingsError

    // جلب بيانات الأقسام والمقاعد
    const { data: sectionsData, error: sectionsError } = await supabase.from("sections").select(`
        *,
        seats (
          *,
          booking_seats (
            *,
            bookings!inner (
              status,
              total_price,
              created_at
            )
          )
        )
      `)

    if (sectionsError) throw sectionsError

    // حساب الإحصائيات الأساسية
    const totalBookings = bookings.length
    const approvedBookings = bookings.filter((b) => b.status === "approved").length
    const pendingBookings = bookings.filter((b) => b.status === "pending").length
    const rejectedBookings = bookings.filter((b) => b.status === "rejected").length
    const totalRevenue = bookings.filter((b) => b.status === "approved").reduce((sum, b) => sum + b.total_price, 0)

    const attendedBookings = bookings.filter((b) => b.attended).length
    const attendanceRate = approvedBookings > 0 ? (attendedBookings / approvedBookings) * 100 : 0

    // إحصائيات الأقسام
    const sectionStats = sectionsData.map((section) => {
      const totalSeats = section.seats.length
      const bookedSeats = section.seats.filter((seat) =>
        seat.booking_seats.some(
          (bs) => bs.bookings.status === "approved" && bs.bookings.created_at >= start && bs.bookings.created_at <= end,
        ),
      ).length

      const revenue = section.seats.reduce((sum, seat) => {
        return (
          sum +
          seat.booking_seats
            .filter(
              (bs) =>
                bs.bookings.status === "approved" && bs.bookings.created_at >= start && bs.bookings.created_at <= end,
            )
            .reduce((seatSum, bs) => seatSum + bs.price, 0)
        )
      }, 0)

      const occupancyRate = totalSeats > 0 ? (bookedSeats / totalSeats) * 100 : 0

      return {
        sectionName: section.name,
        totalSeats,
        bookedSeats,
        revenue,
        occupancyRate,
      }
    })

    // إحصائيات يومية
    const dailyBookingsMap = new Map<string, { bookings: number; revenue: number }>()

    bookings.forEach((booking) => {
      const date = new Date(booking.created_at).toISOString().split("T")[0]
      const current = dailyBookingsMap.get(date) || { bookings: 0, revenue: 0 }

      current.bookings += 1
      if (booking.status === "approved") {
        current.revenue += booking.total_price
      }

      dailyBookingsMap.set(date, current)
    })

    const dailyBookings = Array.from(dailyBookingsMap.entries())
      .map(([date, stats]) => ({
        date,
        ...stats,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    // إحصائيات طرق الدفع
    const paymentMethodMap = new Map<string, { count: number; revenue: number }>()

    bookings
      .filter((b) => b.status === "approved")
      .forEach((booking) => {
        const method = booking.payment_method
        const current = paymentMethodMap.get(method) || { count: 0, revenue: 0 }

        current.count += 1
        current.revenue += booking.total_price

        paymentMethodMap.set(method, current)
      })

    const paymentMethodStats = Array.from(paymentMethodMap.entries()).map(([method, stats]) => ({
      method: method === "cash" ? "نقدي" : "فودافون كاش",
      ...stats,
    }))

    const reportData: ReportData = {
      totalBookings,
      approvedBookings,
      pendingBookings,
      rejectedBookings,
      totalRevenue,
      attendanceRate,
      sectionStats,
      dailyBookings,
      paymentMethodStats,
    }

    return { success: true, data: reportData }
  } catch (error) {
    console.error("خطأ في إنشاء التقرير:", error)
    return { success: false, error }
  }
}

export async function exportReportToPDF(reportData: ReportData, title = "تقرير حجوزات حفلة النيروز") {
  // في التطبيق الحقيقي، يمكن استخدام مكتبة مثل jsPDF
  const reportContent = `
${title}
تاريخ التقرير: ${new Date().toLocaleDateString("ar-EG")}

الإحصائيات العامة:
- إجمالي الحجوزات: ${reportData.totalBookings}
- الحجوزات المقبولة: ${reportData.approvedBookings}
- الحجوزات المعلقة: ${reportData.pendingBookings}
- الحجوزات المرفوضة: ${reportData.rejectedBookings}
- إجمالي الإيرادات: ${reportData.totalRevenue} جنيه
- معدل الحضور: ${reportData.attendanceRate.toFixed(1)}%

إحصائيات الأقسام:
${reportData.sectionStats
  .map(
    (section) =>
      `- ${section.sectionName}: ${section.bookedSeats}/${section.totalSeats} مقعد (${section.occupancyRate.toFixed(1)}%) - إيرادات: ${section.revenue} جنيه`,
  )
  .join("\n")}

إحصائيات طرق الدفع:
${reportData.paymentMethodStats
  .map((method) => `- ${method.method}: ${method.count} حجز - إيرادات: ${method.revenue} جنيه`)
  .join("\n")}
  `

  // إنشاء ملف نصي للتحميل
  const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
