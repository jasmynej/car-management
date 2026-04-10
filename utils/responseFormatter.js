/**
 * Response Formatter Utility
 * 
 * Standardizes API response formats across the application.
 */

class ResponseFormatter {
  /**
   * Format success response
   * @param {*} data - Response data
   * @param {string} message - Success message
   * @param {Object} metadata - Additional metadata
   * @returns {Object} Formatted response
   */
  static success(data, message = 'Success', metadata = {}) {
    return {
      success: true,
      message,
      data,
      ...metadata,
    };
  }

  /**
   * Format error response
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {*} errors - Detailed errors
   * @returns {Object} Formatted error response
   */
  static error(message = 'An error occurred', statusCode = 500, errors = null) {
    const response = {
      success: false,
      message,
      statusCode,
    };

    if (errors) {
      response.errors = errors;
    }

    return response;
  }

  /**
   * Format paginated response
   * @param {Array} data - Response data array
   * @param {number} total - Total count
   * @param {number} page - Current page
   * @param {number} limit - Items per page
   * @returns {Object} Formatted paginated response
   */
  static paginated(data, total, page = 1, limit = 50) {
    return {
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }
}

module.exports = ResponseFormatter;
