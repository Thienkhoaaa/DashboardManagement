from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from sqlalchemy import text, func
from datetime import datetime, date
import config

app = Flask(__name__)
CORS(app)  # Allow React dev server to call this API

app.config["SQLALCHEMY_BINDS"] = {
    "default": config.SQL_SERVER_CONN,
    "payroll": config.MYSQL_CONN,
}
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# ─────────────────────────────────────────────
#  SQL SERVER MODELS  (HUMAN_2025)
# ─────────────────────────────────────────────

class Department(db.Model):
    __tablename__ = "Departments"
    __bind_key__ = "default"
    DepartmentID   = db.Column(db.Integer, primary_key=True)
    DepartmentName = db.Column(db.String(100), nullable=False)
    CreatedAt      = db.Column(db.DateTime)
    UpdatedAt      = db.Column(db.DateTime)


class Position(db.Model):
    __tablename__ = "Positions"
    __bind_key__ = "default"
    PositionID   = db.Column(db.Integer, primary_key=True)
    PositionName = db.Column(db.String(100), nullable=False)
    CreatedAt    = db.Column(db.DateTime)
    UpdatedAt    = db.Column(db.DateTime)


class Employee(db.Model):
    __tablename__ = "Employees"
    __bind_key__ = "default"
    EmployeeID   = db.Column(db.Integer, primary_key=True)
    FullName     = db.Column(db.String(100), nullable=False)
    DateOfBirth  = db.Column(db.Date)
    Gender       = db.Column(db.String(10))
    PhoneNumber  = db.Column(db.String(15))
    Email        = db.Column(db.String(100))
    HireDate     = db.Column(db.Date)
    DepartmentID = db.Column(db.Integer, db.ForeignKey("Departments.DepartmentID"))
    PositionID   = db.Column(db.Integer, db.ForeignKey("Positions.PositionID"))
    Status       = db.Column(db.String(50))
    CreatedAt    = db.Column(db.DateTime)
    UpdatedAt    = db.Column(db.DateTime)

    department = db.relationship("Department", foreign_keys=[DepartmentID])
    position   = db.relationship("Position",   foreign_keys=[PositionID])


class Dividend(db.Model):
    __tablename__ = "Dividends"
    __bind_key__ = "default"
    DividendID     = db.Column(db.Integer, primary_key=True)
    EmployeeID     = db.Column(db.Integer, db.ForeignKey("Employees.EmployeeID"))
    DividendAmount = db.Column(db.Numeric(12, 2), nullable=False)
    DividendDate   = db.Column(db.Date, nullable=False)
    CreatedAt      = db.Column(db.DateTime)


# ─────────────────────────────────────────────
#  MYSQL MODELS  (payroll)
# ─────────────────────────────────────────────

class Attendance(db.Model):
    __tablename__ = "attendance"
    __bind_key__ = "payroll"
    AttendanceID      = db.Column(db.Integer, primary_key=True)
    EmployeeID        = db.Column(db.Integer)
    WorkDays          = db.Column(db.Integer)
    AbsentDays        = db.Column(db.Integer)
    LeaveDays         = db.Column(db.Integer)
    AttendanceMonth   = db.Column(db.Date)
    CreatedAt         = db.Column(db.DateTime)


class Salary(db.Model):
    __tablename__ = "salaries"
    __bind_key__ = "payroll"
    SalaryID    = db.Column(db.Integer, primary_key=True)
    EmployeeID  = db.Column(db.Integer)
    SalaryMonth = db.Column(db.Date)
    BaseSalary  = db.Column(db.Numeric(15, 2))
    Bonus       = db.Column(db.Numeric(15, 2))
    Deductions  = db.Column(db.Numeric(15, 2))
    NetSalary   = db.Column(db.Numeric(15, 2))
    CreatedAt   = db.Column(db.DateTime)


class EmployeePayroll(db.Model):
    __tablename__ = "employees_payroll"
    __bind_key__ = "payroll"
    EmployeeID   = db.Column(db.Integer, primary_key=True)
    FullName     = db.Column(db.String(100))
    DepartmentID = db.Column(db.Integer)
    PositionID   = db.Column(db.Integer)
    Status       = db.Column(db.String(50))
    SyncedAt     = db.Column(db.DateTime)


class DepartmentPayroll(db.Model):
    __tablename__ = "departments_payroll"
    __bind_key__ = "payroll"
    DepartmentID   = db.Column(db.Integer, primary_key=True)
    DepartmentName = db.Column(db.String(100))
    SyncedAt       = db.Column(db.DateTime)


class PositionPayroll(db.Model):
    __tablename__ = "positions_payroll"
    __bind_key__ = "payroll"
    PositionID   = db.Column(db.Integer, primary_key=True)
    PositionName = db.Column(db.String(100))
    SyncedAt     = db.Column(db.DateTime)


# ─────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────

def fmt_currency(value):
    """Format a numeric value as $X,XXX or $X.XM."""
    if value is None:
        return "$0"
    v = float(value)
    if v >= 1_000_000:
        return f"${v/1_000_000:.1f}M"
    if v >= 1_000:
        return f"${v:,.0f}"
    return f"${v:.2f}"


def fmt_date(d):
    """Format a date object to 'Mon DD, YYYY'."""
    if d is None:
        return ""
    if isinstance(d, (date, datetime)):
        return d.strftime("%b %d, %Y")
    return str(d)


def fmt_month(d):
    """Format a date to 'MMM YYYY' e.g. 'Jan 2024'."""
    if d is None:
        return ""
    if isinstance(d, (date, datetime)):
        return d.strftime("%b %Y")
    return str(d)


def emp_id(raw_id):
    return f"EMP-{raw_id:04d}"


def pct_change(current, previous):
    if previous and previous != 0:
        diff = ((current - previous) / previous) * 100
        sign = "+" if diff >= 0 else ""
        return f"{sign}{diff:.1f}%"
    return "+0.0%"


# ─────────────────────────────────────────────
#  DASHBOARD ENDPOINTS
# ─────────────────────────────────────────────

@app.route("/api/dashboard/stats")
def dashboard_stats():
    # Total employees
    total_emp = Employee.query.count()

    # Monthly payroll — latest month vs previous
    latest_salary = db.session.query(
        func.max(Salary.SalaryMonth)
    ).scalar()

    monthly_net = db.session.query(
        func.sum(Salary.NetSalary)
    ).filter(Salary.SalaryMonth == latest_salary).scalar() or 0

    # Previous month payroll for change calculation
    prev_salary_row = db.session.query(
        func.max(Salary.SalaryMonth)
    ).filter(Salary.SalaryMonth < latest_salary).scalar()

    prev_net = 0
    if prev_salary_row:
        prev_net = db.session.query(
            func.sum(Salary.NetSalary)
        ).filter(Salary.SalaryMonth == prev_salary_row).scalar() or 0

    # Absenteeism rate — latest month
    latest_attend = db.session.query(
        func.max(Attendance.AttendanceMonth)
    ).scalar()

    attend_rows = Attendance.query.filter(
        Attendance.AttendanceMonth == latest_attend
    ).all()

    if attend_rows:
        total_days   = sum((r.WorkDays or 0) + (r.AbsentDays or 0) for r in attend_rows)
        total_absent = sum(r.AbsentDays or 0 for r in attend_rows)
        absent_rate  = (total_absent / total_days * 100) if total_days else 0
    else:
        absent_rate = 0

    # YTD dividends
    current_year = datetime.now().year
    ytd_div = db.session.query(
        func.sum(Dividend.DividendAmount)
    ).filter(
        func.year(Dividend.DividendDate) == current_year
    ).scalar() or 0

    return jsonify({
        "totalEmployees": {
            "value": f"{total_emp:,}",
            "change": "+0.0%",
            "positive": True,
        },
        "monthlyPayroll": {
            "value": fmt_currency(monthly_net),
            "change": pct_change(float(monthly_net), float(prev_net)),
            "positive": float(monthly_net) >= float(prev_net),
        },
        "absenteeismRate": {
            "value": f"{absent_rate:.1f}%",
            "change": "+0.0%",
            "positive": False,
        },
        "ytdDividends": {
            "value": fmt_currency(ytd_div),
            "change": "+0.0%",
            "positive": True,
        },
    })


@app.route("/api/dashboard/payroll-trends")
def payroll_trends():
    """Last 6 months of total payroll and bonus (used as overtime proxy)."""
    rows = db.session.query(
        Salary.SalaryMonth,
        func.sum(Salary.NetSalary).label("totalPayroll"),
        func.sum(Salary.Bonus).label("bonusTotal"),
    ).group_by(Salary.SalaryMonth)\
     .order_by(Salary.SalaryMonth.desc())\
     .limit(6).all()

    # Reverse so oldest→newest for the chart
    rows = list(reversed(rows))

    result = []
    for r in rows:
        result.append({
            "month": r.SalaryMonth.strftime("%b") if r.SalaryMonth else "",
            "totalPayroll": float(r.totalPayroll or 0),
            "overtimeCost": float(r.bonusTotal or 0),
        })

    return jsonify(result)


@app.route("/api/dashboard/department-overview")
def department_overview():
    """Headcount and avg net salary per department."""
    departments = Department.query.all()

    # Build dept -> employee list map
    employees = Employee.query.all()
    emp_by_dept = {}
    for e in employees:
        emp_by_dept.setdefault(e.DepartmentID, []).append(e.EmployeeID)

    # Fetch all salaries for the latest month
    latest_month = db.session.query(func.max(Salary.SalaryMonth)).scalar()
    salaries = {}
    if latest_month:
        for s in Salary.query.filter(Salary.SalaryMonth == latest_month).all():
            salaries[s.EmployeeID] = float(s.NetSalary or 0)

    result = []
    for dept in departments:
        emp_ids = emp_by_dept.get(dept.DepartmentID, [])
        headcount = len(emp_ids)
        dept_salaries = [salaries[eid] for eid in emp_ids if eid in salaries]
        avg_salary = sum(dept_salaries) / len(dept_salaries) if dept_salaries else 0

        # Simple budget status heuristic
        if avg_salary == 0:
            status = "REVIEW"
        elif avg_salary > 15000:
            status = "OVER BUDGET"
        else:
            status = "ON BUDGET"

        result.append({
            "name": dept.DepartmentName,
            "headcount": headcount,
            "avgSalary": fmt_currency(avg_salary),
            "status": status,
        })

    return jsonify(result)


# ─────────────────────────────────────────────
#  EMPLOYEES ENDPOINTS
# ─────────────────────────────────────────────

@app.route("/api/employees")
def get_employees():
    search = request.args.get("q", "").strip().lower()

    query = Employee.query
    if search:
        query = query.filter(
            Employee.FullName.ilike(f"%{search}%")
        )

    employees = query.all()

    # Pre-load dept and position names
    depts = {d.DepartmentID: d.DepartmentName for d in Department.query.all()}
    positions = {p.PositionID: p.PositionName for p in Position.query.all()}

    def initials(name):
        parts = name.split()
        return (parts[0][0] + parts[-1][0]).upper() if len(parts) >= 2 else name[:2].upper()

    result = []
    for e in employees:
        result.append({
            "id": emp_id(e.EmployeeID),
            "rawId": e.EmployeeID,
            "name": e.FullName,
            "initials": initials(e.FullName),
            "department": depts.get(e.DepartmentID, "—"),
            "position": positions.get(e.PositionID, "—"),
            "status": (e.Status or "ACTIVE").upper(),
            "joinDate": fmt_date(e.HireDate),
            "email": e.Email or "",
            "phone": e.PhoneNumber or "",
            "gender": e.Gender or "",
            "dob": fmt_date(e.DateOfBirth),
        })

    return jsonify(result)


@app.route("/api/employees/<int:employee_id>")
def get_employee(employee_id):
    e = Employee.query.get_or_404(employee_id)
    depts     = {d.DepartmentID: d.DepartmentName for d in Department.query.all()}
    positions = {p.PositionID: p.PositionName     for p in Position.query.all()}

    def initials(name):
        parts = name.split()
        return (parts[0][0] + parts[-1][0]).upper() if len(parts) >= 2 else name[:2].upper()

    return jsonify({
        "id": emp_id(e.EmployeeID),
        "rawId": e.EmployeeID,
        "name": e.FullName,
        "initials": initials(e.FullName),
        "department": depts.get(e.DepartmentID, "—"),
        "position": positions.get(e.PositionID, "—"),
        "status": (e.Status or "ACTIVE").upper(),
        "joinDate": fmt_date(e.HireDate),
        "email": e.Email or "",
        "phone": e.PhoneNumber or "",
        "gender": e.Gender or "",
        "dob": fmt_date(e.DateOfBirth),
    })


# ─────────────────────────────────────────────
#  PAYROLL ENDPOINTS
# ─────────────────────────────────────────────

@app.route("/api/payroll/<int:employee_id>")
def get_payroll(employee_id):
    e = Employee.query.get_or_404(employee_id)

    depts     = {d.DepartmentID: d.DepartmentName for d in Department.query.all()}
    positions = {p.PositionID: p.PositionName     for p in Position.query.all()}

    # Latest attendance record
    attend = Attendance.query.filter(
        Attendance.EmployeeID == employee_id
    ).order_by(Attendance.AttendanceMonth.desc()).first()

    # All salary records (history), newest first
    salary_rows = Salary.query.filter(
        Salary.EmployeeID == employee_id
    ).order_by(Salary.SalaryMonth.desc()).all()

    latest_sal = salary_rows[0] if salary_rows else None

    # Build attendance block
    if attend:
        attendance = {
            "workDays":    attend.WorkDays or 0,
            "period":      attend.AttendanceMonth.strftime("%b %Y").upper() if attend.AttendanceMonth else "",
            "leaveDays":   attend.LeaveDays or 0,
            "leaveStatus": "APPROVED",
            "absentDays":  attend.AbsentDays or 0,
            "absentStatus": "Unpaid" if (attend.AbsentDays or 0) > 0 else "None",
        }
    else:
        attendance = {
            "workDays": 0, "period": "", "leaveDays": 0,
            "leaveStatus": "—", "absentDays": 0, "absentStatus": "—",
        }

    # Build current period block
    if latest_sal:
        base       = float(latest_sal.BaseSalary or 0)
        bonus      = float(latest_sal.Bonus or 0)
        deductions = float(latest_sal.Deductions or 0)
        net        = float(latest_sal.NetSalary or 0)
        current_period = {
            "netSalary":       fmt_currency(net),
            "directDeposit":   "ending in ****",
            "baseSalary":      fmt_currency(base),
            "bonusAllowances": fmt_currency(bonus),
            "taxesDeductions": f"-{fmt_currency(deductions)}",
        }
    else:
        current_period = {
            "netSalary": "$0", "directDeposit": "—",
            "baseSalary": "$0", "bonusAllowances": "$0", "taxesDeductions": "$0",
        }

    # Build salary history
    history = []
    for i, s in enumerate(salary_rows):
        history.append({
            "period":     fmt_month(s.SalaryMonth),
            "base":       fmt_currency(s.BaseSalary),
            "bonus":      fmt_currency(s.Bonus),
            "deductions": f"-{fmt_currency(s.Deductions)}",
            "net":        fmt_currency(s.NetSalary),
            "status":     "PROCESSING" if i == 0 else "PAID",
        })

    return jsonify({
        "employee": {
            "id":   emp_id(e.EmployeeID),
            "name": e.FullName,
            "title": positions.get(e.PositionID, "—"),
            "dept":  depts.get(e.DepartmentID, "—") + " Dept",
        },
        "attendance":    attendance,
        "currentPeriod": current_period,
        "salaryHistory": history,
    })


# ─────────────────────────────────────────────
#  DEPARTMENTS ENDPOINTS
# ─────────────────────────────────────────────

@app.route("/api/departments")
def get_departments():
    departments = Department.query.all()
    employees   = Employee.query.all()
    positions   = Position.query.all()

    # Count employees per dept and per position within dept
    emp_by_dept = {}
    emp_by_pos_dept = {}
    for e in employees:
        emp_by_dept.setdefault(e.DepartmentID, 0)
        emp_by_dept[e.DepartmentID] += 1

        key = (e.DepartmentID, e.PositionID)
        emp_by_pos_dept.setdefault(key, 0)
        emp_by_pos_dept[key] += 1

    pos_map = {p.PositionID: p.PositionName for p in positions}

    # Collect all position IDs that appear in each dept
    pos_in_dept = {}
    for e in employees:
        pos_in_dept.setdefault(e.DepartmentID, set()).add(e.PositionID)

    # Icon assignment (cycle through available icons)
    icons = ["code", "people", "finance", "chart", "settings"]

    result = []
    for i, dept in enumerate(departments):
        headcount = emp_by_dept.get(dept.DepartmentID, 0)

        positions_list = []
        for pid in pos_in_dept.get(dept.DepartmentID, []):
            hc = emp_by_pos_dept.get((dept.DepartmentID, pid), 0)
            positions_list.append({
                "level": "1a",
                "title": pos_map.get(pid, f"Position {pid}"),
                "hc":    f"{hc} HC",
                "open":  False,
            })

        result.append({
            "id":        f"DEP-{dept.DepartmentID:03d}",
            "name":      dept.DepartmentName,
            "employees": headcount,
            "budget":    "—",
            "icon":      icons[i % len(icons)],
            "positions": positions_list,
        })

    return jsonify(result)


# ─────────────────────────────────────────────
#  DIVIDENDS ENDPOINT
# ─────────────────────────────────────────────

@app.route("/api/dividends")
def get_dividends():
    current_year = datetime.now().year

    ytd_total = db.session.query(
        func.sum(Dividend.DividendAmount)
    ).filter(
        func.year(Dividend.DividendDate) == current_year
    ).scalar() or 0

    # Per-employee list
    rows = db.session.query(
        Dividend.EmployeeID,
        func.sum(Dividend.DividendAmount).label("total"),
    ).filter(
        func.year(Dividend.DividendDate) == current_year
    ).group_by(Dividend.EmployeeID).all()

    return jsonify({
        "ytdTotal": fmt_currency(ytd_total),
        "ytdTotalRaw": float(ytd_total),
        "perEmployee": [
            {"employeeId": emp_id(r.EmployeeID), "total": float(r.total)}
            for r in rows
        ],
    })


# ─────────────────────────────────────────────
#  HEALTH CHECK
# ─────────────────────────────────────────────

@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
