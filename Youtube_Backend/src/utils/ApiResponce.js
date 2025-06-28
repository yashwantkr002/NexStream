class ApiResponse {
  constructor(status, message = "Success", data = null) {
    this.status = status;
    this.message = message;
    this.data = data;
  }

}

export default ApiResponse;