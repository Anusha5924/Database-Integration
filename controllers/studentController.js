const mongoose = require('mongoose');
const Student = require('../models/Student');

const memoryStudents = [];

const isMongoConnected = () => mongoose.connection.readyState === 1;

const createMemoryStudent = (data) => {
  const student = {
    _id: `${Date.now()}`,
    ...data,
  };
  memoryStudents.push(student);
  return student;
};

const findMemoryStudent = (id) => memoryStudents.find((student) => student._id === id);

const updateMemoryStudent = (id, data) => {
  const index = memoryStudents.findIndex((student) => student._id === id);
  if (index === -1) return null;

  memoryStudents[index] = { ...memoryStudents[index], ...data, _id: id };
  return memoryStudents[index];
};

const deleteMemoryStudent = (id) => {
  const index = memoryStudents.findIndex((student) => student._id === id);
  if (index === -1) return null;

  const [deletedStudent] = memoryStudents.splice(index, 1);
  return deletedStudent;
};

exports.createStudent = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const student = createMemoryStudent(req.body);
      return res.status(201).json(student);
    }

    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudents = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json(memoryStudents.slice().reverse());
    }

    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const student = findMemoryStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      return res.json(student);
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const student = updateMemoryStudent(req.params.id, req.body);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      return res.json(student);
    }

    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      const student = deleteMemoryStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }
      return res.json({ message: 'Student Deleted' });
    }

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
