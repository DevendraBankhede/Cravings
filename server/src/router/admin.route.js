import express from "express";
import { AdminAuthProtect } from "../middleware/auth.middleware.js";
import {
  GetAdminOverview,
  GetAllUsers,
  GetAllRestaurantsAdmin,
  UpdateRestaurantStatus,
  GetAllOrdersAdmin,
} from "../controller/admin.controller.js";

const router = express.Router();

router.get("/overview", AdminAuthProtect, GetAdminOverview);
router.get("/users", AdminAuthProtect, GetAllUsers);
router.get("/restaurants", AdminAuthProtect, GetAllRestaurantsAdmin);
router.patch("/restaurant/:restaurantId/status", AdminAuthProtect, UpdateRestaurantStatus);
router.get("/orders", AdminAuthProtect, GetAllOrdersAdmin);

export default router;