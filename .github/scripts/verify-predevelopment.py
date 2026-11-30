#!/usr/bin/env python3
"""Validate the canonical documentation set and its traceable records.

This read-only check covers documentation structure and project record integrity.
It does not validate product behavior or claim Stable acceptance.
"""
import os
import re
import shutil
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"

CORE_ROOT_DOCUMENTS = (
    "INDEX.md",
    "PROJECT-DEFINITION.md",
    "REQUIREMENTS-SPECIFICATION.md",
    "SCOPE-ROADMAP.md",
    "TECHNICAL-RESEARCH.md",
    "SYSTEM-ARCHITECTURE.md",
    "DATA-INTERFACE-DESIGN.md",
    "USER-EXPERIENCE.md",
    "SECURITY-RISK.md",
    "TEST-QUALITY-PLAN.md",
    "DEVELOPMENT-PLAN.md",
    "ISSUES-REGISTRY.md",
    "ENGINEERING-GOVERNANCE.md",
    "CI-CD-RELEASE.md",
    "PLUGIN-SKILLS-GUIDE.md",
    "DEVELOPMENT-PROGRESS.md",
    "REQUIREMENTS-TRACEABILITY.md",
    "FINAL-MANUAL-ACCEPTANCE.md",
    "STABLE-ACCEPTANCE.md",
    "PREPARATION-HANDOVER.md",
)
CORE_DOCUMENTS = CORE_ROOT_DOCUMENTS + ("adr/README.md",)
CANONICAL_DOCS_DIRECTORIES = {"adr", "evidence"}

CORE_METADATA = (
    "文档名称",
    "文档编号",
    "文档职责",
    "当前版本",
    "状态",
    "最后更新日期",
    "适用范围",
    "权威资料来源",
    "关联文档",
)

FIXED_SECTIONS = {
    "PLUGIN-SKILLS-GUIDE.md": (
        "插件研究范围与核实状态",
        "全部插件能力档案",
        "全部已发现 Skills 工作档案",
        "插件与 Skills 适用性分类",
        "GitHub 插件与 GitHub MCP 分工",
        "项目生命周期任务路由矩阵",
        "各开发阶段插件调用顺序",
        "多插件协同与成果交接",
        "重叠能力与工具选择优先级",
        "权限授权及文件实体化规则",
        "插件失败与备用执行机制",
        "能力变更与指南维护记录",
    ),
    "DEVELOPMENT-PROGRESS.md": (
        "项目身份与进度基线",
        "当前版本与开发阶段",
        "前期准备完成度",
        "正式开发任务完成度",
        "正式开发剩余百分比",
        "自动化验证完成度",
        "人工验收完成度",
        "Stable 发布验收完成度",
        "全部任务数量统计",
        "已完成任务",
        "正在处理的任务",
        "尚未开始的任务",
        "受阻与失败任务",
        "当前分支及未合并 PR",
        "已知风险与待决策事项",
        "下一项开发任务",
        "最近验证与完成证据",
        "完整进度变更记录",
    ),
    "PREPARATION-HANDOVER.md": (
        "项目名称",
        "GitHub 仓库地址",
        "实际默认分支",
        "准备工作分支",
        "工程基线提交 SHA",
        "准备工作 PR",
        "项目目标与范围基线",
        "正式需求版本",
        "已确认技术路线",
        "已确认系统架构",
        "工程文档读取顺序",
        "插件与 Skills 指南位置",
        "Issues 登记位置",
        "实际必要任务数量",
        "当前开发进度",
        "已完成准备事项",
        "尚未完成准备事项",
        "阻断问题与剩余风险",
        "首个可执行开发任务",
        "下一阶段进入条件",
        "准备阶段审查结果",
        "最终准备状态",
    ),
}

TABLE_SPECS = (
    ("REQUIREMENTS-SPECIFICATION.md", "REQ", 28, 13),
    ("REQUIREMENTS-SPECIFICATION.md", "NFR", 12, 7),
    ("SECURITY-RISK.md", "RISK", 13, 9),
    ("TEST-QUALITY-PLAN.md", "TEST", 28, 10),
    ("DEVELOPMENT-PLAN.md", "TASK", 21, 11),
    ("STABLE-ACCEPTANCE.md", "GATE", 11, 9),
)

NUMBERED_DOC_PATH_PATTERN = re.compile(
    r"(?<![\w/])docs/\d{2}-[\w-]+\.md\b",
    re.IGNORECASE,
)
PRIVATE_INSTRUCTION_NAME_PATTERN = re.compile(
    r"(?:^|[\\/\s(\"']) (?:[-–—]\s*)?[（(]\d+[）)]\s*"
    r"【[^】\r\n]{3,160}】[^\\/\r\n<>:\"|?*]*"
    r"\.txt(?=$|[\\/\s)\"',;，。.])",
    re.IGNORECASE | re.VERBOSE,
)


class ValidationError(RuntimeError):
    """An actionable canonical documentation failure."""


def require(condition, message):
    if not condition:
        raise ValidationError(message)


def read(path):
    target = ROOT / path
    require(target.is_file(), f"Missing required file: {path}")
    return target.read_text(encoding="utf-8")


def numbered_rows(path, prefix):
    if isinstance(prefix, tuple):
        prefix_pattern = "(?:" + "|".join(re.escape(value) for value in prefix) + ")"
    else:
        prefix_pattern = re.escape(prefix)
    pattern = re.compile(r"^\|\s*(" + prefix_pattern + r"-\d{3})\s*\|")
    return [
        (match.group(1), line)
        for line in read(path).splitlines()
        if (match := pattern.match(line))
    ]


def check_numbered(path, prefix, count):
    identities = [identity for identity, _ in numbered_rows(path, prefix)]
    prefixes = prefix if isinstance(prefix, tuple) else (prefix,)
    expected = [
        f"{item}-{number:03d}"
        for item in prefixes
        for number in range(1, count[item] + 1)
    ] if isinstance(count, dict) else [
        f"{item}-{number:03d}"
        for item in prefixes
        for number in range(1, count + 1)
    ]
    require(
        identities == expected,
        f"{path}: numbered records are missing, extra, duplicated or out of order",
    )
    return set(identities)


def markdown_sources():
    sources = list(DOCS.rglob("*.md"))
    sources.extend((ROOT / "README.md", ROOT / "AGENTS.md"))
    return sources


def registered_docs_directories():
    index = read("docs/INDEX.md")
    directories = set()
    for match in re.finditer(r"\[[^\]\n]*\]\(([^)\s]+)\)", index):
        target = urlsplit(match.group(1))
        if target.scheme or target.netloc or not target.path:
            continue
        resolved = (DOCS / unquote(target.path)).resolve()
        try:
            relative = resolved.relative_to(DOCS.resolve())
        except ValueError:
            continue
        if target.path.endswith("/"):
            directory = relative
        elif resolved.is_file():
            directory = relative.parent
        else:
            continue
        parts = directory.parts
        for depth in range(1, len(parts) + 1):
            directories.add(Path(*parts[:depth]).as_posix())
    return directories


def check_root_layout():
    require(DOCS.is_dir(), "Missing docs directory")
    actual_markdown = {path.name for path in DOCS.glob("*.md")}
    expected_markdown = set(CORE_ROOT_DOCUMENTS)
    require(
        actual_markdown == expected_markdown,
        "docs root must contain exactly the 20 canonical Markdown documents; "
        f"missing={sorted(expected_markdown - actual_markdown)}, "
        f"extra={sorted(actual_markdown - expected_markdown)}",
    )
    extra_files = [
        path.name
        for path in DOCS.iterdir()
        if path.is_file() and path.suffix.lower() != ".md"
    ]
    require(
        not extra_files,
        f"docs root contains non-core files: {sorted(extra_files)}",
    )
    expected_directories = registered_docs_directories()
    actual_directories = {
        path.relative_to(DOCS).as_posix()
        for path in DOCS.rglob("*")
        if path.is_dir()
    }
    require(
        expected_directories == CANONICAL_DOCS_DIRECTORIES
        and actual_directories == CANONICAL_DOCS_DIRECTORIES,
        "docs must contain only indexed ADR and evidence directories; "
        f"missing registrations={sorted(actual_directories - expected_directories)}, "
        f"missing directories={sorted(expected_directories - actual_directories)}",
    )
    for name in CORE_DOCUMENTS:
        require((DOCS / name).is_file(), f"Missing required authority: docs/{name}")


def check_document(path, index):
    content = read(f"docs/{path}")
    require(content.startswith("# "), f"Missing Markdown title: docs/{path}")
    headings = re.findall(r"^## (.+)$", content, re.MULTILINE)
    required_main_sections = ("正式正文", "未决事项", "变更记录")
    require(
        tuple(item for item in headings if item in required_main_sections)
        == required_main_sections,
        f"Missing or out-of-order document sections: docs/{path}",
    )
    metadata = content.split("## 正式正文", 1)[0]
    fields = re.findall(
        r"^(?:- )?(?:\*\*)?([^：:\n*]+)(?:\*\*)?[：:]",
        metadata,
        re.MULTILINE,
    )
    require(
        tuple(field for field in fields if field in CORE_METADATA) == CORE_METADATA,
        f"Missing or out-of-order metadata: docs/{path}",
    )
    require(
        f"DOC-{index:02d}" in metadata,
        f"Incorrect document ID: docs/{path}",
    )
    name = Path(path).name
    if name in FIXED_SECTIONS:
        expected = FIXED_SECTIONS[name]
        actual = re.findall(r"^#{2,6} (?:\d+\. )?(.+)$", content, re.MULTILINE)
        require(
            tuple(title for title in actual if title in expected) == expected,
            f"Missing or out-of-order fixed sections: docs/{path}",
        )


def check_markdown_links():
    missing = []
    stale_numbered_paths = []
    for source in markdown_sources():
        content = source.read_text(encoding="utf-8")
        for match in re.finditer(r"\[[^\]\n]*\]\(([^)\s]+)\)", content):
            target = urlsplit(match.group(1))
            if target.scheme or target.netloc or not target.path:
                continue
            resolved = (source.parent / unquote(target.path)).resolve()
            if not resolved.exists():
                missing.append(
                    (str(source.relative_to(ROOT)), match.group(1))
                )
        for match in NUMBERED_DOC_PATH_PATTERN.finditer(content):
            stale_numbered_paths.append(
                (str(source.relative_to(ROOT)), match.group(0))
            )
    require(not missing, f"Broken live relative Markdown links: {missing[:20]}")
    require(
        not stale_numbered_paths,
        "Live Markdown files reference superseded numbered paths: "
        f"{stale_numbered_paths[:20]}",
    )
def check_repository_instruction_names():
    private_names = []
    numbered_paths = []
    ignored_directories = {".git", "node_modules", "coverage", "dist", "build"}
    for directory, subdirectories, filenames in os.walk(ROOT):
        subdirectories[:] = [
            name for name in subdirectories if name not in ignored_directories
        ]
        for filename in filenames:
            path = Path(directory) / filename
            if path.is_symlink():
                continue
            relative_name = path.relative_to(ROOT).as_posix()
            if PRIVATE_INSTRUCTION_NAME_PATTERN.search(relative_name):
                private_names.append(relative_name)
                continue
            try:
                if path.stat().st_size > 4_000_000:
                    continue
                data = path.read_bytes()
            except OSError:
                continue
            if b"\0" in data:
                continue
            try:
                content = data.decode("utf-8")
            except UnicodeDecodeError:
                continue
            decoded_content = unquote(content)
            if PRIVATE_INSTRUCTION_NAME_PATTERN.search(decoded_content):
                private_names.append(relative_name)
            if NUMBERED_DOC_PATH_PATTERN.search(decoded_content):
                numbered_paths.append(relative_name)
    require(
        not private_names,
        "Repository contains a numbered private-instruction filename: "
        f"{private_names[:20]}",
    )
    require(
        not numbered_paths,
        "Repository text references superseded numbered documentation paths: "
        f"{numbered_paths[:20]}",
    )


def check_canonical_record_tables():
    checked = {}
    for filename, prefix, count, width in TABLE_SPECS:
        records = numbered_rows("docs/" + filename, prefix)
        identities = [identity for identity, _ in records]
        expected = [f"{prefix}-{number:03d}" for number in range(1, count + 1)]
        require(
            identities == expected,
            f"docs/{filename}: complete ordered {prefix} records are required",
        )
        for identity, line in records:
            fields = [field.strip() for field in line.strip("|").split("|")]
            require(
                len(fields) == width,
                f"docs/{filename}: {identity} has {len(fields)} fields, expected {width}",
            )
            if prefix == "TEST":
                require(
                    fields[1] == "REQ-" + identity[-3:],
                    f"docs/{filename}: {identity} must map to the matching REQ",
                )
        checked[prefix] = set(identities)
    return checked


def parse_gate_ids(value, identity):
    tokens = set(re.findall(r"\bGATE-\d{3}\b", value))
    for start, end in re.findall(r"\bGATE-(\d{3})\.\.(\d{3})\b", value):
        first, last = int(start), int(end)
        require(
            first <= last and 1 <= first <= last <= 11,
            f"{identity}: invalid gate range GATE-{start}..{end}",
        )
        tokens.update(f"GATE-{number:03d}" for number in range(first, last + 1))
    return tokens


def check_traceability(record_ids):
    path = "docs/REQUIREMENTS-TRACEABILITY.md"
    rows = numbered_rows(path, ("REQ", "NFR"))
    expected = [
        *(f"REQ-{number:03d}" for number in range(1, 29)),
        *(f"NFR-{number:03d}" for number in range(1, 13)),
    ]
    actual = [identity for identity, _ in rows]
    require(actual == expected, f"{path}: expected all 28 REQ and 12 NFR rows")
    tasks = record_ids["TASK"]
    gates = record_ids["GATE"]
    requirements = record_ids["REQ"]
    tests = record_ids["TEST"]
    for identity, line in rows:
        fields = [field.strip() for field in line.strip("|").split("|")]
        require(
            len(fields) == 17,
            f"{path}: {identity} must contain exactly 17 fields",
        )
        linked_tasks = set(re.findall(r"\bTASK-\d{3}\b", fields[8]))
        require(linked_tasks, f"{path}: {identity} must link to a TASK")
        require(
            linked_tasks <= tasks,
            f"{path}: {identity} contains unknown TASK refs {sorted(linked_tasks - tasks)}",
        )
        linked_gates = parse_gate_ids(fields[13], identity)
        require(
            linked_gates and linked_gates <= gates,
            f"{path}: {identity} has missing or unknown GATE refs",
        )
        linked_tests = set(re.findall(r"\bTEST-\d{3}\b", fields[11]))
        require(
            linked_tests <= tests,
            f"{path}: {identity} contains unknown TEST refs",
        )
        if identity.startswith("REQ-"):
            expected_test = "TEST-" + identity[-3:]
            require(
                linked_tests and expected_test in linked_tests,
                f"{path}: {identity} must link to {expected_test}",
            )
        else:
            require(
                bool(fields[11]),
                f"{path}: {identity} must describe its verification evidence",
            )
        linked_requirements = set(re.findall(r"\bREQ-\d{3}\b", fields[3]))
        require(
            linked_requirements <= requirements,
            f"{path}: {identity} contains unknown REQ refs",
        )
        linked_nfrs = set(re.findall(r"\bNFR-\d{3}\b", fields[4]))
        require(
            linked_nfrs <= record_ids["NFR"],
            f"{path}: {identity} contains unknown NFR refs",
        )
        if identity.startswith("REQ-"):
            require(
                fields[3] == "FR-" + identity[-3:],
                f"{path}: {identity} must map to the same-numbered FR",
            )
        else:
            require(
                identity in linked_nfrs,
                f"{path}: {identity} must include itself in the NFR mapping",
            )


def find_record(path, prefix, identity):
    return next(
        (line for record_id, line in numbered_rows(path, prefix)
         if record_id == identity),
        None,
    )


def check_fixed_product_contracts():
    requirements = read("docs/REQUIREMENTS-SPECIFICATION.md")
    research = read("docs/TECHNICAL-RESEARCH.md")
    handover = read("docs/PREPARATION-HANDOVER.md")
    plan = read("docs/DEVELOPMENT-PLAN.md")
    architecture = read("docs/SYSTEM-ARCHITECTURE.md")
    acceptance = read("docs/STABLE-ACCEPTANCE.md")
    risk = read("docs/SECURITY-RISK.md")
    readme = read("README.md")
    agents = read("AGENTS.md")

    for marker in (
        "docs/INDEX.md",
        "docs/DEVELOPMENT-PROGRESS.md",
        "docs/PLUGIN-SKILLS-GUIDE.md",
        "docs/STABLE-ACCEPTANCE.md",
    ):
        require(marker in readme, f"README must point to {marker}")
    for marker in (
        "docs/INDEX.md",
        "docs/PREPARATION-HANDOVER.md",
        "docs/DEVELOPMENT-PROGRESS.md",
        "docs/ISSUES-REGISTRY.md",
        "docs/PLUGIN-SKILLS-GUIDE.md",
        "docs/STABLE-ACCEPTANCE.md",
    ):
        require(marker in agents, f"AGENTS.md must point to {marker}")

    for marker in ("REQ-028", "真实 ZIP", "I-010", "REQ-017", "REQ-018", "I-011"):
        require(marker in requirements, f"Canonical requirements omit {marker}")
    nfr_zip = find_record("docs/REQUIREMENTS-SPECIFICATION.md", "NFR", "NFR-011")
    require(nfr_zip and "ZIP" in nfr_zip, "NFR-011 must retain the ZIP requirement")
    for marker in ("POC-02T-LIVE", "POC-04A", "POC-04B", "POC-03C"):
        require(marker in research, f"Canonical technical research omits {marker}")
    require(
        "TASK-001" in handover and "已整合" in handover,
        "Handover must disclose the integrated TASK-001 entry point",
    )
    require(
        "Stable" in handover and "STABLE-ACCEPTANCE.md" in handover,
        "Handover must link to the distinct Stable acceptance record",
    )
    require("POC-02T-LIVE" in research, "Real-browser evidence must remain distinguishable")
    require(
        "Electron" in architecture
        and ("preload" in architecture or "预加载" in architecture),
            "Canonical architecture must preserve the Electron boundary")
    zip_task = find_record("docs/DEVELOPMENT-PLAN.md", "TASK", "TASK-020")
    require(zip_task and "ZIP" in zip_task and "REQ-028" in zip_task,
            "TASK-020 must retain the real ZIP release scope")
    zip_test = find_record("docs/TEST-QUALITY-PLAN.md", "TEST", "TEST-028")
    require(zip_test and "REQ-028" in zip_test and "ZIP" in zip_test,
            "TEST-028 must validate the real ZIP deliverable")
    for gate_id in ("GATE-009", "GATE-011"):
        gate = find_record("docs/STABLE-ACCEPTANCE.md", "GATE", gate_id)
        require(gate and "ZIP" in gate and "RAR" not in gate,
                f"{gate_id} must retain the current ZIP release contract")
    for marker in ("Tampermonkey", "REQ-017", "REQ-018"):
        require(marker in requirements, f"Tampermonkey requirements omit {marker}")
    for test_id in ("TEST-017", "TEST-018"):
        test = find_record("docs/TEST-QUALITY-PLAN.md", "TEST", test_id)
        require(test and "Tampermonkey" in test,
                f"{test_id} must retain Tampermonkey acceptance")
    for gate_id in ("GATE-004", "GATE-005"):
        gate = find_record("docs/STABLE-ACCEPTANCE.md", "GATE", gate_id)
        require(gate and "Tampermonkey" in gate,
                f"{gate_id} must retain Tampermonkey acceptance")
    for marker in ("RISK-001", "RISK-002", "RISK-005", "RISK-007", "Chrome"):
        require(marker in risk, f"Canonical risk register omits {marker}")
    require(
        "本地" in handover and "开发" in handover,
        "Handover must describe the local development route",
    )


def check_issue_and_manual_registers(record_ids):
    registry = numbered_rows("docs/ISSUES-REGISTRY.md", "TASK")
    require(
        [identity for identity, _ in registry]
        == [f"TASK-{number:03d}" for number in range(1, 22)],
        "ISSUES-REGISTRY must cover TASK-001..021 in order",
    )
    for identity, line in registry:
        cells = [field.strip() for field in line.strip("|").split("|")]
        require(len(cells) == 12, f"ISSUES-REGISTRY: {identity} must contain 12 fields")
        task_refs = set(re.findall(r"\bTASK-\d{3}\b", cells[8]))
        require(
            task_refs <= record_ids["TASK"],
            f"ISSUES-REGISTRY: {identity} has unknown prerequisite TASK",
        )
    manual_content = read("docs/FINAL-MANUAL-ACCEPTANCE.md")
    manual_parts = re.split(
        r"^### MANUAL-(\d{3})\b.*$",
        manual_content,
        flags=re.MULTILINE,
    )
    manual = manual_parts[1::2]
    require(manual == [f"{number:03d}" for number in range(1, 9)],
            "FINAL-MANUAL-ACCEPTANCE must retain MANUAL-001..008 in order")
    expected_fields = (
        "关联需求",
        "关联测试",
        "验收目标",
        "必要原因",
        "使用环境",
        "准备条件",
        "操作步骤",
        "预期结果",
        "通过标准",
        "失败标准",
        "证据要求",
        "当前状态",
        "失败后的处理任务",
    )
    for manual_id, section in zip(manual, manual_parts[2::2]):
        found_fields = re.findall(r"^- ([^：]+)：", section, re.MULTILINE)
        require(
            tuple(found_fields[:len(expected_fields)]) == expected_fields,
            f"MANUAL-{manual_id}: required evidence fields are missing or reordered",
        )


def check_detailed_contracts():
    specs = (
        ("REQUIREMENTS-SPECIFICATION.md", "FR", 28, r"^\| ([^|]+) \| (.+?) \|$",
         "功能编号|关联需求|功能名称|功能目标|适用用户|前置条件|触发方式|输入参数|输入校验|正常流程|状态变化|输出结果|异常流程|边界条件|取消机制|恢复机制|权限要求|数据影响|关联模块|依赖功能|禁止行为|验收条件|验证方式|适用版本|优先级|确认状态"),
        ("REQUIREMENTS-SPECIFICATION.md", "NFR", 12, r"^\| ([^|]+) \| (.+?) \|$",
         "需求编号|质量类别|目标行为|适用环境|限制条件|验收指标|指标依据|测量方法|测试环境|通过条件|失败条件|关联风险|关联模块|适用版本|优先级|确认状态"),
        ("SYSTEM-ARCHITECTURE.md", "MOD", 25, r"^\d+\. \*\*([^*]+)\*\*：(.+)$",
         "模块编号|模块名称|关联需求|核心职责|不承担的职责|输入|输出|公开接口|内部状态|依赖模块|被依赖模块|数据影响|异常处理|资源管理|安全边界|预期目录|测试策略|完成条件"),
        ("SECURITY-RISK.md", "RISK", 13, r"^- \*\*([^*]+)\*\*：(.+)$",
         "风险编号|风险类别|风险描述|触发条件|发生可能性|影响程度|风险等级|关联需求|受影响模块|预防措施|检测方法|缓解措施|恢复方案|责任任务|当前状态|关闭条件|剩余风险"),
        ("TEST-QUALITY-PLAN.md", "TEST", 28, r"^- \*\*([^*]+)\*\*：(.+)$",
         "测试编号|关联需求|关联功能|关联风险|测试类型|测试目标|测试环境|前置条件|输入数据|执行步骤|预期结果|通过条件|失败条件|自动化方式|证据要求|关联开发任务|当前状态|实际结果"),
    )
    for filename, prefix, total, field_pattern, labels in specs:
        document = read(f"docs/{filename}")
        pattern = rf"^#{{3,5}} (?:<code>)?({prefix}-\d{{3}})(?:</code>)? [^\n]*$\n"
        sections = re.split(pattern, document, flags=re.MULTILINE)
        identifiers = sections[1::2]
        require(identifiers == [f"{prefix}-{n:03}" for n in range(1, total + 1)],
                f"{filename}: incomplete or duplicate {prefix} specifications")
        for identifier, remainder in zip(identifiers, sections[2::2]):
            body = re.split(r"^#{1,6} ", remainder, maxsplit=1, flags=re.MULTILINE)[0]
            fields = [(key.strip(), value.strip()) for key, value in
                      re.findall(field_pattern, body, re.MULTILINE)]
            if fields and fields[0] == ("字段", "内容"):
                fields = [entry for entry in fields[1:] if entry != ("---", "---")]
            require([key for key, _ in fields] == labels.split("|") and
                    fields[0][1] == identifier and all(value for _, value in fields),
                    f"{filename}: {identifier} has missing, blank or out-of-order fields")

    adr_labels = (
        "决策编号|决策标题|日期|状态|关联需求|决策背景|约束条件|候选方案|技术证据|最终决策|"
        "选择原因|排除原因|正面影响|负面影响|风险控制|验证方法|替代条件|关联决策"
    ).split("|")
    decisions = sorted((DOCS / "adr").glob("ADR-*.md"))
    require(bool(decisions), "ADR index does not have any corresponding decisions")
    for count, path in enumerate(decisions, start=1):
        fields = re.findall(r"^- ([^：]+)：(.+)$", path.read_text("utf-8"), re.MULTILINE)
        require([key for key, _ in fields] == adr_labels and
                fields[0][1] == f"ADR-{count:03}" and all(value.strip() for _, value in fields),
                f"{path.name}: ADR fields, identifiers or order do not match the decision contract")


def validate():
    check_root_layout()
    for index, path in enumerate(CORE_DOCUMENTS, start=1):
        check_document(path, index)
    records = check_canonical_record_tables()
    check_traceability(records)
    check_issue_and_manual_registers(records)
    check_detailed_contracts()
    check_markdown_links()
    check_repository_instruction_names()
    check_fixed_product_contracts()
    print("PASS: exactly 20 canonical docs at the docs root; all subdirectories are indexed")
    print("PASS: 28 REQ, 12 NFR, 13 RISK, 28 TEST, 21 TASK, 11 GATE canonical records")
    print("PASS: 40 traceability rows with 17 fields and known TASK/REQ/TEST/GATE references")
    print("PASS: canonical metadata, fixed sections, Issue registry and MANUAL numbering")
    print("PASS: live Markdown links, conditional admission, ZIP and Tampermonkey contracts")
    print("PASS: detailed function, nonfunctional, module, risk, test and ADR fields")


def copied_fixture():
    temporary = tempfile.TemporaryDirectory(prefix="canonical-docs-selftest-")
    destination = Path(temporary.name)
    ignored = shutil.ignore_patterns(
        ".git", "node_modules", "dist", "build", "coverage",
    )
    shutil.copytree(ROOT, destination, dirs_exist_ok=True, ignore=ignored)
    return temporary, destination


def rejected_fixture(name, mutate):
    temporary, destination = copied_fixture()
    global ROOT, DOCS
    previous_root, previous_docs = ROOT, DOCS
    try:
        ROOT, DOCS = destination, destination / "docs"
        mutate(destination)
        try:
            validate()
        except ValidationError:
            print(f"PASS: canonical verifier rejects {name}")
            return
        raise ValidationError(f"Self-test failed to reject {name}")
    finally:
        ROOT, DOCS = previous_root, previous_docs
        temporary.cleanup()


def self_test():
    validate()

    def strip_function_field(root):
        path = root / "docs/REQUIREMENTS-SPECIFICATION.md"
        text = path.read_text("utf-8")
        text = re.sub(r"^\| 验收条件 \| [^\n]+\n", "", text, count=1,
                      flags=re.MULTILINE)
        path.write_text(text, encoding="utf-8")

    rejected_fixture("a function specification missing its acceptance field", strip_function_field)
    rejected_fixture(
        "an unregistered material directory",
        lambda root: (
            root / "docs/unregistered-material/snapshot.md"
        ).parent.mkdir(parents=True, exist_ok=True)
        or (root / "docs/unregistered-material/snapshot.md").write_text(
            "# stale root copy\n", encoding="utf-8"
        ),
    )

    def private_filename_reference(root):
        path = root / "README.md"
        marker = "See " + "（1）" + "【sample】" + ".txt."
        path.write_text(
            path.read_text(encoding="utf-8") + marker,
            encoding="utf-8",
        )

    rejected_fixture(
        "a numbered private-instruction filename",
        private_filename_reference,
    )

    def numbered_path_reference(root):
        path = root / "README.md"
        marker = "docs/" + "42" + "-sample.md"
        path.write_text(
            path.read_text(encoding="utf-8") + marker,
            encoding="utf-8",
        )

    rejected_fixture(
        "a superseded numbered documentation path",
        numbered_path_reference,
    )

    def unknown_task(root):
        path = root / "docs/REQUIREMENTS-TRACEABILITY.md"
        content = path.read_text(encoding="utf-8")
        content = content.replace("TASK-002", "TASK-999", 1)
        path.write_text(content, encoding="utf-8")

    rejected_fixture("an unknown TASK reference in the canonical trace", unknown_task)

    def unknown_requirement(root):
        path = root / "docs/REQUIREMENTS-TRACEABILITY.md"
        content = path.read_text(encoding="utf-8")
        content = content.replace("| REQ-001 |", "| REQ-999 |", 1)
        path.write_text(content, encoding="utf-8")

    rejected_fixture("an unknown REQ in the canonical trace", unknown_requirement)

    def mismatched_test(root):
        path = root / "docs/REQUIREMENTS-TRACEABILITY.md"
        content = path.read_text(encoding="utf-8")
        first_row = re.search(r"^\| REQ-001 \|.*$", content, re.MULTILINE)
        require(first_row, "Self-test fixture lacks REQ-001")
        content = content[:first_row.start()] + first_row.group(0).replace(
            "TEST-001", "TEST-002", 1
        ) + content[first_row.end():]
        path.write_text(content, encoding="utf-8")

    rejected_fixture("a mismatched REQ/TEST link", mismatched_test)

    def missing_authority(root):
        (root / "docs/DEVELOPMENT-PLAN.md").rename(
            root / "docs/DEVELOPMENT-PLAN.md.absent"
        )

    rejected_fixture("a missing canonical authority", missing_authority)


if __name__ == "__main__":
    try:
        if sys.argv[1:] == ["--self-test"]:
            self_test()
        elif not sys.argv[1:]:
            validate()
        else:
            raise ValidationError("Only --self-test or no arguments are supported")
    except (ValidationError, OSError, UnicodeError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        sys.exit(1)
