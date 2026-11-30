#!/usr/bin/env python3
"""Validate the canonical documentation set and its traceable records.

This read-only check covers documentation structure and project record integrity.
It does not validate product behavior or claim Stable acceptance.
"""
from pathlib import Path
import re
import shutil
import sys
import tempfile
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

ARCHIVED_LEGACY_DOCUMENTS = (
    "00-intake.md",
    "01-product.md",
    "02-requirements.md",
    "03-feasibility.md",
    "04-architecture.md",
    "05-experience.md",
    "06-security-risk.md",
    "07-testing.md",
    "08-release.md",
    "09-development-plan.md",
    "10-traceability.md",
    "11-readiness.md",
    "12-handoff.md",
    "13-predevelopment-admission.md",
    "14-stable-work-register.md",
    "15-issue-driven-stable-bridge.md",
    "16-cross-session-issue-claims.md",
    "17-owner-authorized-governance-recovery.md",
    "18-claim-round-coordination.md",
    "18-production-coordination-gates.md",
    "19-stable-v7-migration.md",
    "original-product-requirements.txt",
    "product-rebaseline.md",
)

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

LEGACY_REFERENCE_PATTERN = re.compile(
    r"(?<!archive/)docs/(?:"
    + "|".join(
        re.escape(Path(name).stem)
        for name in ARCHIVED_LEGACY_DOCUMENTS
        if name.endswith(".md")
    )
    + r")\.md\b"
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
    sources = [
        path for path in DOCS.rglob("*.md")
        if "archive" not in path.relative_to(DOCS).parts
    ]
    sources.extend((ROOT / "README.md", ROOT / "AGENTS.md"))
    return sources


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
    required_directories = ("adr", "archive")
    for name in required_directories:
        require((DOCS / name).is_dir(), f"Missing docs/{name}/ directory")
    require(
        (DOCS / "archive" / "README.md").is_file(),
        "Missing docs/archive/README.md",
    )
    for name in CORE_DOCUMENTS:
        require((DOCS / name).is_file(), f"Missing required authority: docs/{name}")
    for name in ARCHIVED_LEGACY_DOCUMENTS:
        require(
            (DOCS / "archive" / name).is_file(),
            f"Missing archived legacy document: docs/archive/{name}",
        )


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
    stale_root_links = []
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
        for match in LEGACY_REFERENCE_PATTERN.finditer(content):
            stale_root_links.append(
                (str(source.relative_to(ROOT)), match.group(0))
            )
    require(not missing, f"Broken live relative Markdown links: {missing[:20]}")
    require(
        not stale_root_links,
        f"Live files reference pre-migration docs paths: {stale_root_links[:20]}",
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
        "docs/archive/README.md",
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
    require("docs/09-development-plan.md" not in plan,
            "Canonical development plan cannot depend on its archived predecessor")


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


def validate():
    check_root_layout()
    for index, path in enumerate(CORE_DOCUMENTS, start=1):
        check_document(path, index)
    records = check_canonical_record_tables()
    check_traceability(records)
    check_issue_and_manual_registers(records)
    check_markdown_links()
    check_fixed_product_contracts()
    print("PASS: exactly 20 canonical docs at the docs root; legacy files retained under docs/archive")
    print("PASS: 28 REQ, 12 NFR, 13 RISK, 28 TEST, 21 TASK, 11 GATE canonical records")
    print("PASS: 40 traceability rows with 17 fields and known TASK/REQ/TEST/GATE references")
    print("PASS: canonical metadata, fixed sections, Issue registry and MANUAL numbering")
    print("PASS: live Markdown links, conditional admission, ZIP and Tampermonkey contracts")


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
    rejected_fixture(
        "a legacy document left at the docs root",
        lambda root: (root / "docs/09-development-plan.md").write_text(
            "# stale root copy\n", encoding="utf-8"
        ),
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
