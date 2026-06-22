const Joi = require('joi');

const validateRegister = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    userType: Joi.string().valid('admin', 'doctor', 'nurse', 'receptionist').required(),
    clinicId: Joi.string().uuid().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};

const validateClinic = (req, res, next) => {
  const schema = Joi.object({
    clinicName: Joi.string().required(),
    clinicType: Joi.string().valid('dental', 'medical', 'pediatric').required(),
    address: Joi.string().required(),
    phone: Joi.string().required(),
    email: Joi.string().email().required(),
    licenseNumber: Joi.string().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};

const validateAppointment = (req, res, next) => {
  const schema = Joi.object({
    patientId: Joi.string().uuid().required(),
    appointmentTime: Joi.date().required(),
    appointmentType: Joi.string().required(),
    notes: Joi.string()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateClinic,
  validateAppointment
};
