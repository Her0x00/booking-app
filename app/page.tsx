"use client"

import { useState } from "react"
import { BookingCalendar } from "../components/booking-calendar"
import { BookingPanel } from "../components/booking-panel"
import { BookingList } from "../components/booking-list"


export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleBookingSuccess = () => {
    // Trigger a refresh of the booking list
    setRefreshTrigger(prev => prev + 1)
  }

  return (
    <main className="container mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-semibold mb-6">
        Book a resource
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <BookingCalendar onDateSelect={setSelectedDate} />
        </div>

        <div className="md:col-span-2">
          <BookingPanel selectedDate={selectedDate} onBookingSuccess={handleBookingSuccess} />
        </div>
      </div>

      <div className="mt-10">
        <BookingList refreshTrigger={refreshTrigger} />
      </div>
    </main>
  )
}
