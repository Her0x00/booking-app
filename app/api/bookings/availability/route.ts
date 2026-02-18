import prisma from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const roomId = searchParams.get("roomId");
        const date = searchParams.get("date");

        if (!roomId || !date) {
            return new Response(
                JSON.stringify({ error: "Missing required parameters: roomId, date" }),
                { status: 400 }
            );
        }

        const selectedDate = new Date(date);
        const dayStart = new Date(selectedDate);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(selectedDate);
        dayEnd.setHours(23, 59, 59, 999);

        // Get all bookings for this room on this day
        const bookings = await prisma.booking.findMany({
            where: {
                roomId,
                date: {
                    gte: dayStart,
                    lte: dayEnd,
                },
            },
            select: {
                date: true,
            },
        });

        // Extract hours that are booked
        const bookedHours = bookings.map((b) => b.date.getHours());

        // Define available time slots (9 AM to 4 PM)
        const availableSlots = [9, 10, 11, 13, 14, 15].filter(
            (hour) => !bookedHours.includes(hour)
        );

        return new Response(JSON.stringify({ available: availableSlots, booked: bookedHours }), {
            status: 200,
        });
    } catch (error) {
        console.error("Availability check error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to check availability" }),
            { status: 500 }
        );
    }
}
