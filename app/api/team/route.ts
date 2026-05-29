import { getCurrentUser } from "@/app/lib/auth";
import prisma from "@/app/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "You are not authenticated" },
        { status: 401 },
      );
    }

    const teams = await prisma.team.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        code: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({ teams });
  } catch (error) {
    console.error("Error fetching teams list:", error);
    return NextResponse.json(
      { error: "Internal Server Error, Something went wrong" },
      { status: 500 },
    );
  }
}
