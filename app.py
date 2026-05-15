from flask import Flask, jsonify
import config
from extensions import db, cors

from routes.employees import employees_bp
from routes.departments import departments_bp
from routes.payroll import payroll_bp
from routes.dashboard import dashboard_bp, dividends_bp

app = Flask(__name__)
cors.init_app(app)

app.config["SQLALCHEMY_BINDS"] = {
    "default": config.SQL_SERVER_CONN,
    "payroll": config.MYSQL_CONN,
}
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# Register Blueprints
app.register_blueprint(employees_bp)
app.register_blueprint(departments_bp)
app.register_blueprint(payroll_bp)
app.register_blueprint(dashboard_bp)
app.register_blueprint(dividends_bp)

# Health Check
@app.route("/api/health")
def health_check():
    try:
        from models import Employee
        Employee.query.first()
        return jsonify({"status": "ok", "message": "Connected to all databases successfully!"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
