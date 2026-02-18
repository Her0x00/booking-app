import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export async function POST(request: Request) {
    try {
        // Get the session to verify the user is authenticated
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user) {
            return new Response(
                JSON.stringify({ error: "Unauthorized" }),
                { status: 401 }
            );
        }

        const body = await request.json();
        const { roomId, date } = body;

        // Validate required fields
        if (!roomId || !date) {
            return new Response(
                JSON.stringify({ error: "Missing required fields: roomId, date" }),
                { status: 400 }
            );
        }

        const bookingDate = new Date(date);

        // Check for existing bookings in the same hour
        const startOfHour = new Date(bookingDate);
        startOfHour.setMinutes(0, 0, 0);

        const endOfHour = new Date(bookingDate);
        endOfHour.setMinutes(59, 59, 999);

        const existingBooking = await prisma.booking.findFirst({
            where: {
                roomId,
                date: {
                    gte: startOfHour,
                    lte: endOfHour,
                },
            },
        });

        if (existingBooking) {
            return new Response(
                JSON.stringify({ error: "This room is already booked for this time slot" }),
                { status: 409 }
            );
        }

        // Create the booking
        const booking = await prisma.booking.create({
            data: {
                roomId,
                userId: session.user.id,
                date: bookingDate,
            },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
                room: true,
            },
        });

        return new Response(JSON.stringify(booking), { status: 201 });
    } catch (error) {
        console.error("Booking error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to create booking" }),
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        // Get the session to verify the user is authenticated
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user) {
            return new Response(
                JSON.stringify({ error: "Unauthorized" }),
                { status: 401 }
            );
        }

        // Get user's bookings
        const bookings = await prisma.booking.findMany({
            where: {
                userId: session.user.id,
            },
            include: {
                room: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                date: "asc",
            },
        });

        return new Response(JSON.stringify(bookings), { status: 200 });
    } catch (error) {
        console.error("Fetch bookings error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to fetch bookings" }),
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        // Get the session to verify the user is authenticated
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user) {
            return new Response(
                JSON.stringify({ error: "Unauthorized" }),
                { status: 401 }
            );
        }

        const body = await request.json();
        const { bookingId } = body;

        // Validate required fields
        if (!bookingId) {
            return new Response(
                JSON.stringify({ error: "Missing required field: bookingId" }),
                { status: 400 }
            );
        }

        // Get the booking to verify ownership
        const booking = await prisma.booking.findUnique({
            where: {
                id: bookingId,
            },
        });

        if (!booking) {
            return new Response(
                JSON.stringify({ error: "Booking not found" }),
                { status: 404 }
            );
        }

        // Verify that the booking belongs to the current user
        if (booking.userId !== session.user.id) {
            return new Response(
                JSON.stringify({ error: "You can only delete your own bookings" }),
                { status: 403 }
            );
        }

        // Delete the booking
        await prisma.booking.delete({
            where: {
                id: bookingId,
            },
        });

        return new Response(JSON.stringify({ message: "Booking deleted successfully" }), { status: 200 });
    } catch (error) {
        console.error("Delete booking error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to delete booking" }),
            { status: 500 }
        );
    }
}
