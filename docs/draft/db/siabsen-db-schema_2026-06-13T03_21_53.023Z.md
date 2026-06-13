# siabsen-db-schema documentation
## Summary

- [Introduction](#introduction)
- [Database Type](#database-type)
- [Table Structure](#table-structure)
	- [roles](#roles)
	- [permissions](#permissions)
	- [role_permissions](#role_permissions)
	- [users](#users)
	- [academic_years](#academic_years)
	- [classes](#classes)
	- [students](#students)
	- [attendances](#attendances)
	- [permits](#permits)
- [Relationships](#relationships)
- [Database Diagram](#database-diagram)

## Introduction

## Database type

- **Database system:** SQLite
## Table structure

### roles

| Name           | Type    | Settings                         | References | Note |
| -------------- | ------- | -------------------------------- | ---------- | ---- |
| **id**         | INTEGER | 🔑 PK, null, autoincrement       |            |      |
| **name**       | TEXT    | not null, unique                 |            |      |
| **created_at** | TEXT    | null, default: CURRENT_TIMESTAMP |            |      | 


### permissions

| Name            | Type    | Settings                         | References | Note |
| --------------- | ------- | -------------------------------- | ---------- | ---- |
| **id**          | INTEGER | 🔑 PK, null, autoincrement       |            |      |
| **name**        | TEXT    | not null, unique                 |            |      |
| **description** | TEXT    | null                             |            |      |
| **created_at**  | TEXT    | null, default: CURRENT_TIMESTAMP |            |      | 


### role_permissions

| Name              | Type    | Settings        | References                                    | Note |
| ----------------- | ------- | --------------- | --------------------------------------------- | ---- |
| **role_id**       | INTEGER | 🔑 PK, not null | fk_role_permissions_role_id_roles             |      |
| **permission_id** | INTEGER | 🔑 PK, not null | fk_role_permissions_permission_id_permissions |      | 


### users

| Name              | Type    | Settings                         | References             | Note |
| ----------------- | ------- | -------------------------------- | ---------------------- | ---- |
| **id**            | TEXT    | 🔑 PK, null                      |                        |      |
| **email**         | TEXT    | not null, unique                 |                        |      |
| **password_hash** | TEXT    | not null                         |                        |      |
| **role_id**       | INTEGER | not null                         | fk_users_role_id_roles |      |
| **full_name**     | TEXT    | not null                         |                        |      |
| **created_at**    | TEXT    | null, default: CURRENT_TIMESTAMP |                        |      |
| **updated_at**    | TEXT    | null, default: CURRENT_TIMESTAMP |                        |      | 


### academic_years

| Name           | Type    | Settings                         | References | Note |
| -------------- | ------- | -------------------------------- | ---------- | ---- |
| **id**         | INTEGER | 🔑 PK, null, autoincrement       |            |      |
| **name**       | TEXT    | not null                         |            |      |
| **is_active**  | INTEGER | null, default: 0                 |            |      |
| **created_at** | TEXT    | null, default: CURRENT_TIMESTAMP |            |      | 


### classes

| Name                    | Type    | Settings                         | References                           | Note |
| ----------------------- | ------- | -------------------------------- | ------------------------------------ | ---- |
| **id**                  | INTEGER | 🔑 PK, null, autoincrement       |                                      |      |
| **name**                | TEXT    | not null                         |                                      |      |
| **guardian_teacher_id** | TEXT    | null                             | fk_classes_guardian_teacher_id_users |      |
| **created_at**          | TEXT    | null, default: CURRENT_TIMESTAMP |                                      |      | 


### students

| Name                 | Type    | Settings                         | References                           | Note |
| -------------------- | ------- | -------------------------------- | ------------------------------------ | ---- |
| **id**               | TEXT    | 🔑 PK, null                      |                                      |      |
| **parent_id**        | TEXT    | null                             | fk_students_parent_id_users          |      |
| **current_class_id** | INTEGER | null                             | fk_students_current_class_id_classes |      |
| **nisn**             | TEXT    | not null, unique                 |                                      |      |
| **full_name**        | TEXT    | not null                         |                                      |      |
| **qr_code_string**   | TEXT    | not null, unique                 |                                      |      |
| **status**           | TEXT    | null, default: AKTIF             |                                      |      |
| **created_at**       | TEXT    | null, default: CURRENT_TIMESTAMP |                                      |      |
| **updated_at**       | TEXT    | null, default: CURRENT_TIMESTAMP |                                      |      | 


### attendances

| Name                 | Type    | Settings                         | References                                     | Note |
| -------------------- | ------- | -------------------------------- | ---------------------------------------------- | ---- |
| **id**               | INTEGER | 🔑 PK, null, autoincrement       |                                                |      |
| **student_id**       | TEXT    | not null                         | fk_attendances_student_id_students             |      |
| **class_id**         | INTEGER | not null                         | fk_attendances_class_id_classes                |      |
| **academic_year_id** | INTEGER | not null                         | fk_attendances_academic_year_id_academic_years |      |
| **date**             | TEXT    | not null                         |                                                |      |
| **check_in_time**    | TEXT    | null                             |                                                |      |
| **check_out_time**   | TEXT    | null                             |                                                |      |
| **status**           | TEXT    | null, default: HADIR             |                                                |      |
| **created_at**       | TEXT    | null, default: CURRENT_TIMESTAMP |                                                |      | 


### permits

| Name               | Type | Settings                         | References                     | Note |
| ------------------ | ---- | -------------------------------- | ------------------------------ | ---- |
| **id**             | TEXT | 🔑 PK, null                      |                                |      |
| **student_id**     | TEXT | not null                         | fk_permits_student_id_students |      |
| **permit_type**    | TEXT | not null                         |                                |      |
| **reason**         | TEXT | not null                         |                                |      |
| **attachment_url** | TEXT | null                             |                                |      |
| **status**         | TEXT | null, default: PENDING           |                                |      |
| **request_date**   | TEXT | not null                         |                                |      |
| **created_at**     | TEXT | null, default: CURRENT_TIMESTAMP |                                |      |
| **updated_at**     | TEXT | null, default: CURRENT_TIMESTAMP |                                |      | 


## Relationships

- **role_permissions to roles**: many_to_one
- **role_permissions to permissions**: many_to_one
- **users to roles**: many_to_one
- **classes to users**: many_to_one
- **students to users**: many_to_one
- **students to classes**: many_to_one
- **attendances to students**: many_to_one
- **attendances to classes**: many_to_one
- **attendances to academic_years**: many_to_one
- **permits to students**: many_to_one

## Database Diagram

```mermaid
erDiagram
	role_permissions }o--|| roles : references
	role_permissions }o--|| permissions : references
	users }o--|| roles : references
	classes }o--|| users : references
	students }o--|| users : references
	students }o--|| classes : references
	attendances }o--|| students : references
	attendances }o--|| classes : references
	attendances }o--|| academic_years : references
	permits }o--|| students : references

	roles {
		INTEGER id
		TEXT name
		TEXT created_at
	}

	permissions {
		INTEGER id
		TEXT name
		TEXT description
		TEXT created_at
	}

	role_permissions {
		INTEGER role_id
		INTEGER permission_id
	}

	users {
		TEXT id
		TEXT email
		TEXT password_hash
		INTEGER role_id
		TEXT full_name
		TEXT created_at
		TEXT updated_at
	}

	academic_years {
		INTEGER id
		TEXT name
		INTEGER is_active
		TEXT created_at
	}

	classes {
		INTEGER id
		TEXT name
		TEXT guardian_teacher_id
		TEXT created_at
	}

	students {
		TEXT id
		TEXT parent_id
		INTEGER current_class_id
		TEXT nisn
		TEXT full_name
		TEXT qr_code_string
		TEXT status
		TEXT created_at
		TEXT updated_at
	}

	attendances {
		INTEGER id
		TEXT student_id
		INTEGER class_id
		INTEGER academic_year_id
		TEXT date
		TEXT check_in_time
		TEXT check_out_time
		TEXT status
		TEXT created_at
	}

	permits {
		TEXT id
		TEXT student_id
		TEXT permit_type
		TEXT reason
		TEXT attachment_url
		TEXT status
		TEXT request_date
		TEXT created_at
		TEXT updated_at
	}
```