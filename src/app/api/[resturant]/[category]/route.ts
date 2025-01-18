/* eslint-disable */

import connect from "@/utils/db";
import Category from "@/models/Category";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import Resturant from "@/models/Resturant";

// Update a specific category by category_id (PATCH)
export const PATCH = async (request: NextRequest) => {
  try {
    const { pathname } = new URL(request.url);
    const pathParts = pathname.split("/");
    const rest_id = pathParts[3]; // Extract rest_id
    const category_id = pathParts[4]; // Extract category_id

    
    if (!rest_id || !Types.ObjectId.isValid(rest_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid restaurant ID" }),
        { status: 400 }
      );
    }
    if (!category_id || !Types.ObjectId.isValid(category_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid category ID" }),
        { status: 400 }
      );
    }
    
    const { name, info, image } = await request.json();

    await connect();

    
    const category = await Category.findById(category_id);
    if (!category) {
      return new NextResponse(
        JSON.stringify({ message: "Category not found" }),
        { status: 404 }
      );
    }
    
    const restaurant = await Resturant.findById(rest_id);
    if (!restaurant) {
      return new NextResponse(
        JSON.stringify({ message: "Restaurant not found" }),
        { status: 404 }
      );
    }

    // Check if the category belongs to the restaurant
    //  if ( !category.resturant.equals(new Types.ObjectId(rest_id)) ) {
    //   return new NextResponse(
    //     JSON.stringify({ message: "Category does not belong to this restaurant" }),
    //     { status: 403 }
    //   );
    // }

    if (name) category.name = name;
    if (info) category.info = info;
    if (image) category.image = image;

    await category.save();

    return new NextResponse(
      JSON.stringify({
        message: "Category updated successfully",
        category,
      }),
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating category:", error);
    return new NextResponse(
      JSON.stringify({ message: "Error updating category", error: error.message }),
      { status: 500 }
    );
  }
};

// Delete a specific category by category_id 
export const DELETE = async (request: NextRequest) => {
  try {
    const { pathname } = new URL(request.url);
    const pathParts = pathname.split("/");
    const rest_id = pathParts[3]; // Extract the rest_id
    const category_id = pathParts[4]; // Extract the category_id

    
    if (!rest_id || !Types.ObjectId.isValid(rest_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid restaurant ID" }),
        { status: 400 }
      );
    }
    if (!category_id || !Types.ObjectId.isValid(category_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid category ID" }),
        { status: 400 }
      );
    }

    await connect();

    const category = await Category.findById(category_id);
    if (!category) {
      return new NextResponse(
        JSON.stringify({ message: "Category not found" }),
        { status: 404 }
      );
    }

    const restaurant = await Resturant.findById(rest_id);
    if (!restaurant) {
      return new NextResponse(
        JSON.stringify({ message: "Restaurant not found" }),
        { status: 404 }
      );
    }

    const deletedSnacks = await Snack.deleteMany({ category: category_id });

    if (deletedSnacks.deletedCount > 0) {
      console.log(`${deletedSnacks.deletedCount} snacks related to category ${category_id} deleted.`);
    }

    // After deleting the snacks, now delete the category
    const deletedCategory = await Category.findByIdAndDelete(category_id);
    if (!deletedCategory) {
      return new NextResponse(
        JSON.stringify({ message: "Category not found" }),
        { status: 404 }
      );
    }

    return new NextResponse(
      JSON.stringify({
        message: "Category and related snacks deleted successfully",
        deletedCategory,
      }),
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error deleting category :", error);
    return new NextResponse(
      JSON.stringify({ message: "Error deleting category ", error: error.message }),
      { status: 500 }
    );
  }
};

// Show category details and all snacks for a specific category (GET)
export const GET = async (request: NextRequest) => {
  try {
    const { pathname } = new URL(request.url);
    const pathParts = pathname.split("/");
    const rest_id = pathParts[3]; // Extract the rest_id from the URL path
    const category_id = pathParts[4]; // Extract the category_id from the URL path

    
    if (!rest_id || !Types.ObjectId.isValid(rest_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid restaurant ID" }),
        { status: 400 }
      );
    }
    if (!category_id || !Types.ObjectId.isValid(category_id)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid category ID" }),
        { status: 400 }
      );
    }

    
    await connect();

    
    const restaurant = await Resturant.findById(rest_id);
    if (!restaurant) {
      return new NextResponse(
        JSON.stringify({ message: "Restaurant not found" }),
        { status: 404 }
      );
    }

    
    const category = await Category.findById( category_id );
    if (!category ) {
      return new NextResponse(
        JSON.stringify({ message: "Category not found" }),
        { status: 404 }
      );
    }
    if ( category._id != rest_id ){
         return new NextResponse (
          JSON.stringify({message : "Category doesn't belong to this Resturant"}),
          {status : 400 },
         )
    }

    const snacks = await Snack.find({ category: category_id });

    return new NextResponse(
      JSON.stringify({
        message: "snacks fetched successfully",
        snacks,
      }),
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching category and snacks:", error);
    return new NextResponse(
      JSON.stringify({ message: "Error fetching category and snacks", error: error.message }),
      { status: 500 }
    );
  }
};


