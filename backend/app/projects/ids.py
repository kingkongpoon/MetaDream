import re
import secrets

# project_id 固定 10 位，仅用小写字母和数字，既可作为文件夹名也便于分享
PROJECT_ID_LENGTH = 10
PROJECT_ID_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz"
PROJECT_ID_PATTERN = re.compile(r"^[0-9a-z]{10}$")


def is_valid_project_id(value: str | None) -> bool:
    return bool(value) and bool(PROJECT_ID_PATTERN.fullmatch(value))


def generate_project_id() -> str:
    return "".join(
        secrets.choice(PROJECT_ID_ALPHABET) for _ in range(PROJECT_ID_LENGTH)
    )
