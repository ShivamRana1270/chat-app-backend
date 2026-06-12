import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password, avatar } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json("User already exists");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      avatar,
    });

   res.json({
  _id: user._id,
  name: user.name,
  email: user.email,
});

  } catch (error) {
    res.status(500).json(error.message);
  }
};

export const login = async (req, res) => {
  console.log(req.body);
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("Invalid credentials");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json("Invalid credentials");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
  },
  token,
});
  } catch (error) {
    res.status(500).json(error.message);
  }
};

  export const getUsers=async (req,res)=>{
    try{
      const users=await User.find({_id:{$ne:req.user}}).select("-password");
      res.json(users);
    } catch(error){
      res.status(500).json(error.message);
    }
  };

  export const deleteUser = async (req, res) => {
  try {
    const userId = req.user.id; // from token

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Account deleted successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};