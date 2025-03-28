import connect from "@/utils/db";
import Category from "@/models/Category";
import Snack from "@/models/Snack"
import { NextRequest, NextResponse } from "next/server";
import Restaurant from "@/models/Restaurant";


// add a snack...
export const POST = async (request: Request) => {
  try {
    await connect();
    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split("/");
    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: "Invalid URL" },
        { status: 400 },
      );
    }
    const { name, info, rate, img, price, isAvailable } = await request.json();
    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: "Invalid Restaurant name" },
        { status: 404 },
      )
    }
    const category = await Category.findOne({ name: category_name, restaurant: restaurant._id });
    if (!category) {
      return NextResponse.json(
        { message: "Invalid Category name" },
        { status: 404 },
      );
    }
    const existingSnack = await Snack.findOne({ name: name, category: category._id });
    if (existingSnack) {
      return NextResponse.json(
        { message: "Snack already existing" },
        { status: 400 },
      );
    }
    const newSnack = new Snack({
      name,
      info,
      rate,
      price,
      isAvailable,
      img,
      category: category._id,
    });
    await newSnack.save();
    return NextResponse.json(
      { message: "Snack created successfully" },
      { status: 200 },
    );

  } catch (error: unknown) {
    console.error('Error fetching categories:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching categories', error: errorMessage },
      { status: 500 }
    );
  }
}

// Update a specific category by category name (PATCH)
export const PATCH = async (request: NextRequest) => {
  try {
    await connect();

    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/');

    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }

    const { name, info, image } = await request.json();

    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }

    if (name) category.name = name;
    if (info) category.info = info;
    if (image) category.image = image;

    await category.save();

    return NextResponse.json(
      { message: 'Category updated successfully', category },
      { status: 200 }
    );
  } catch (error : unknown) {
    console.error('Error updating category:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error updating category', error: errorMessage },
      { status: 500 }
    );
  }
};


// Delete a specific category and all associated snacks (DELETE)
export const DELETE = async (request: NextRequest) => {
  try {
    await connect();

    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/');

    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }

    // Delete all snacks associated with the category
    await Snack.deleteMany({ category: category._id });

    // Delete the category itself
    await Category.deleteOne({ _id: category._id });

    return NextResponse.json(
      { message: 'Category and associated snacks deleted successfully' },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error deleting category and snacks:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error deleting category and snacks', error: errorMessage },
      { status: 500 }
    );
  }
};

// Fetch category details and all snacks for a specific category (GET)
export const GET = async (request: NextRequest) => {
  try {

    await connect();


    const { pathname } = new URL(request.url);
    const [, , rest_name, category_name] = pathname.split('/');


    if (!rest_name || !category_name) {
      return NextResponse.json(
        { message: 'Restaurant name and category name are required' },
        { status: 400 }
      );
    }


    const restaurant = await Restaurant.findOne({ name: rest_name });
    if (!restaurant) {
      return NextResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      );
    }

    const category = await Category.findOne({
      name: category_name,
      restaurant: restaurant._id,
    });
    if (!category) {
      return NextResponse.json(
        { message: 'Category not found' },
        { status: 404 }
      );
    }


    const snacks = await Snack.find({ category: category._id });

    return NextResponse.json(
      {
        message: 'Category and snacks fetched successfully',
        category,
        snacks,
      },
      { status: 200 }
    );
  } catch (error: unknown) {

    console.error('Error fetching category and snacks:', error);


    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'Error fetching category and snacks', error: errorMessage },
      { status: 500 }
    );
  }
};


