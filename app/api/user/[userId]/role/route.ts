import { checkUserPermissions, getCurrentUser } from "@/app/lib/auth";
import prisma from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{
      userId: string;
    }>;
  },
) {
  try {
    const { userId } = await context.params;
    const currentUser = await getCurrentUser();

    if (!currentUser || !checkUserPermissions(currentUser, Role.ADMIN)) {
      return NextResponse.json(
        {
          error: "You are not authenticated",
        },
        {
          status: 401,
        },
      );
    }

    if (userId === currentUser.id) {
      return NextResponse.json(
        {
          message: "You cannot change your own team assignment",
        },
        {
          status: 400,
        },
      );
    }

    const { role } = await request.json();

    //validate role
    const validateRoles = [Role.USER, Role.MANAGER, Role.GUEST];

    if (!validateRoles.includes(role)) {
      return NextResponse.json(
        {
          error: "Invalid role. You can only assign USER, MANAGER, or GUEST roles.",
        },
        {
          status: 400,
        },
      );
    }

    //Update users team assignment
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        role,
      },
      include: {
        team: true,
      },
    });

    return NextResponse.json({
      user: updatedUser,
      message: `User role updated to ${role} successfully`,
    });
  } catch (error) {
    console.error("Role assignment error:", error);
    if (
      error instanceof Error &&
      error.message.includes("Record to update not found.")
    ) {
      return NextResponse.json(
        {
          error: "Internal Server Error, Something went wrong",
        },
        {
          status: 500,
        },
      );
    }
    return NextResponse.json(
      {
        error: "Internal Server Error, Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}
