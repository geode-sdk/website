import { redirect } from "@sveltejs/kit";
import type { LayoutServerLoad } from "./$types.js";

export const load: LayoutServerLoad = async ({ parent }) => {
    const { loggedInUser } = await parent();

    if (!loggedInUser) {
        redirect(302, "/login");
    }

    return { self: loggedInUser };
};
