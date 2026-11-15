import pymysql

# Django's MySQL backend imports MySQLdb and requires mysqlclient >= 2.2.1.
# PyMySQL implements that API. Report a compatible version before installing it.
pymysql.version_info = (2, 2, 7, "final", 0)
pymysql.__version__ = "2.2.7"
pymysql.install_as_MySQLdb()
