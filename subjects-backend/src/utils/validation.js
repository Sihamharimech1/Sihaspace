const { body, validationResult } = require('express-validator');

const validateSubject = [
  body('name').notEmpty().withMessage('Name is required'),
  body('picture').optional().isURL().withMessage('Picture must be a valid URL'),
];

const validateFolder = [
  body('name').notEmpty().withMessage('Folder name is required'),
  body('subjectId').notEmpty().withMessage('Subject ID is required'),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  validateSubject,
  validateFolder,
  validateRequest,
};