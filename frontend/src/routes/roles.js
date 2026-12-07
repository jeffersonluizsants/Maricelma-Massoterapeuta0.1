export const HOME_POR_ROLE = {
    CLIENTE: "/cliente",
    PROFISSIONAL: "/profissional",
    ADMIN: "/admin",
};

export function homeDoUsuario(role) {
    return HOME_POR_ROLE[role] ?? "/login";
}
