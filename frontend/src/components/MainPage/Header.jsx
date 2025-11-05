import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    IconButton,
    Avatar,
    Badge,
    Menu,
    MenuItem
} from "@mui/material";
import { Logout, MenuBook, Notifications } from "@mui/icons-material";

const Header = ({
    username,
    notifications,
    anchorEl,
    handleNotificationClick,
    handleClose,
    handleLogout
}) => {
    return (
        <AppBar position="static" sx={{ background: "transparent", boxShadow: "none", p: 1 }}>
            <Toolbar sx={{ justifyContent: "space-between" }}>
                {/* Logo */}
                <MenuBook sx={{ mr: 2 }} />
                
                {/* App Name */}
                <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
                    ReadNest — Discover Books
                </Typography>

                {/* Right Side Items */}
                <Box display="flex" alignItems="center" gap={2}>
                    <Typography variant="body1">Welcome, {username}</Typography>

                    <Avatar sx={{ bgcolor: "#fff", color: "#08B3E5" }}>
                        {username.charAt(0).toUpperCase()}
                    </Avatar>

                    {/* Notifications */}
                    <IconButton color="inherit" onClick={handleNotificationClick}>
                        <Badge badgeContent={notifications.length} color="error">
                            <Notifications />
                        </Badge>
                    </IconButton>

                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
                        {notifications.length === 0 ? (
                            <MenuItem>No notifications</MenuItem>
                        ) : (
                            notifications.map((note, idx) => (
                                <MenuItem key={idx}>{note.notification}</MenuItem>
                            ))
                        )}
                    </Menu>

                    {/* Logout */}
                    <IconButton color="inherit" onClick={handleLogout}>
                        <Logout />
                    </IconButton>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default Header;
