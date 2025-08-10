import { supabase } from "./supabase"

export interface NotificationData {
  bookingId: string
  type: "booking_created" | "booking_approved" | "booking_rejected" | "booking_cancelled" | "payment_reminder"
  title: string
  message: string
}

export async function createNotification(data: NotificationData) {
  try {
    const { error } = await supabase.from("notifications").insert({
      booking_id: data.bookingId,
      type: data.type,
      title: data.title,
      message: data.message,
    })

    if (error) throw error

    // في التطبيق الحقيقي، يمكن إرسال إشعار push أو SMS هنا
    console.log("تم إنشاء الإشعار:", data.title)

    return { success: true }
  } catch (error) {
    console.error("خطأ في إنشاء الإشعار:", error)
    return { success: false, error }
  }
}

export async function getNotifications(bookingId?: string) {
  try {
    let query = supabase.from("notifications").select("*").order("created_at", { ascending: false })

    if (bookingId) {
      query = query.eq("booking_id", bookingId)
    }

    const { data, error } = await query

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    console.error("خطأ في جلب الإشعارات:", error)
    return { success: false, error }
  }
}

export async function markNotificationAsRead(notificationId: string) {
  try {
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", notificationId)

    if (error) throw error
    return { success: true }
  } catch (error) {
    console.error("خطأ في تحديث الإشعار:", error)
    return { success: false, error }
  }
}

export function getNotificationMessages(type: string, customerName: string, bookingNumber: string) {
  const messages = {
    booking_created: {
      title: "تم إنشاء الحجز بنجاح",
      message: `مرحباً ${customerName}، تم إنشاء حجزك رقم ${bookingNumber} بنجاح. سيتم مراجعته قريباً.`,
    },
    booking_approved: {
      title: "تم قبول حجزك",
      message: `تهانينا ${customerName}! تم قبول حجزك رقم ${bookingNumber}. نتطلع لرؤيتك في الحفل.`,
    },
    booking_rejected: {
      title: "عذراً، لم يتم قبول حجزك",
      message: `عذراً ${customerName}، لم يتم قبول حجزك رقم ${bookingNumber}. يرجى التواصل معنا لمزيد من التفاصيل.`,
    },
    booking_cancelled: {
      title: "تم إلغاء حجزك",
      message: `${customerName}، تم إلغاء حجزك رقم ${bookingNumber}. إذا كان هذا خطأ، يرجى التواصل معنا.`,
    },
    payment_reminder: {
      title: "تذكير بالدفع",
      message: `${customerName}، يرجى إكمال عملية الدفع لحجزك رقم ${bookingNumber} لتأكيد الحجز.`,
    },
  }

  return (
    messages[type as keyof typeof messages] || {
      title: "إشعار جديد",
      message: "لديك إشعار جديد",
    }
  )
}
