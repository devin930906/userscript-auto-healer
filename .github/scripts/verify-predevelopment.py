#!/usr/bin/env python3
"""Read-only predevelopment traceability and handoff integrity checks.

This validates Markdown source consistency, not runtime product functionality.
"""
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"

CORE_DOCUMENTS = (
    "INDEX.md", "PROJECT-DEFINITION.md", "REQUIREMENTS-SPECIFICATION.md",
    "SCOPE-ROADMAP.md", "TECHNICAL-RESEARCH.md", "SYSTEM-ARCHITECTURE.md",
    "DATA-INTERFACE-DESIGN.md", "USER-EXPERIENCE.md", "SECURITY-RISK.md",
    "TEST-QUALITY-PLAN.md", "DEVELOPMENT-PLAN.md", "ISSUES-REGISTRY.md",
    "ENGINEERING-GOVERNANCE.md", "CI-CD-RELEASE.md", "PLUGIN-SKILLS-GUIDE.md",
    "DEVELOPMENT-PROGRESS.md", "REQUIREMENTS-TRACEABILITY.md",
    "FINAL-MANUAL-ACCEPTANCE.md", "STABLE-ACCEPTANCE.md", "PREPARATION-HANDOVER.md",
    "adr/README.md",
)

CORE_METADATA = (
    "文档名称", "文档编号", "文档职责", "当前版本", "状态", "最后更新日期",
    "适用范围", "权威资料来源", "关联文档",
)

FIXED_SECTIONS = {
    "PLUGIN-SKILLS-GUIDE.md": (
        "插件研究范围与核实状态", "全部插件能力档案", "全部已发现 Skills 工作档案",
        "插件与 Skills 适用性分类", "GitHub 插件与 GitHub MCP 分工",
        "项目生命周期任务路由矩阵", "各开发阶段插件调用顺序", "多插件协同与成果交接",
        "重叠能力与工具选择优先级", "权限授权及文件实体化规则",
        "插件失败与备用执行机制", "能力变更与指南维护记录",
    ),
    "DEVELOPMENT-PROGRESS.md": (
        "项目身份与进度基线", "当前版本与开发阶段", "前期准备完成度", "正式开发任务完成度",
        "正式开发剩余百分比", "自动化验证完成度", "人工验收完成度", "Stable 发布验收完成度",
        "全部任务数量统计", "已完成任务", "正在处理的任务", "尚未开始的任务", "受阻与失败任务",
        "当前分支及未合并 PR", "已知风险与待决策事项", "下一项开发任务",
        "最近验证与完成证据", "完整进度变更记录",
    ),
    "PREPARATION-HANDOVER.md": (
        "项目名称", "GitHub 仓库地址", "实际默认分支", "准备工作分支", "工程基线提交 SHA",
        "准备工作 PR", "项目目标与范围基线", "正式需求版本", "已确认技术路线",
        "已确认系统架构", "工程文档读取顺序", "插件与 Skills 指南位置", "Issues 登记位置",
        "实际必要任务数量", "当前开发进度", "已完成准备事项", "尚未完成准备事项",
        "阻断问题与剩余风险", "首个可执行开发任务", "下一阶段进入条件",
        "准备阶段审查结果", "最终准备状态",
    ),
}


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def rows(path, prefix):
    pattern = re.compile(r"^\|\s*(" + prefix + r"-\d{3})\s*\|")
    return [(m.group(1), line) for line in read(path).splitlines()
            if (m := pattern.match(line))]


def check_numbered(path, prefix, count):
    ids = [identity for identity, _ in rows(path, prefix)]
    expected = [f"{prefix}-{n:03d}" for n in range(1, count + 1)]
    assert ids == expected, f"{path}: ordered {prefix} records are missing, extra or duplicated"
    return set(ids)


def references_exist():
    missing = []
    pat = re.compile(r"(?<![A-Za-z0-9_./])(docs/(?:adr/)?[A-Za-z0-9._-]+\.md)\b")
    for source in [*DOCS.rglob("*.md"), ROOT / "README.md", ROOT / "AGENTS.md"]:
        content = source.read_text(encoding="utf-8")
        for target in sorted(set(pat.findall(content))):
            if not (ROOT / target).is_file():
                missing.append((str(source.relative_to(ROOT)), target))
    assert not missing, f"Unknown local document references: {missing}"


def check_core_documents():
    for index, name in enumerate(CORE_DOCUMENTS, start=1):
        source = DOCS / name
        assert source.name in {entry.name for entry in source.parent.iterdir()}, (
            f"Missing required authority: docs/{name}"
        )
        content = read(f"docs/{name}")
        assert content.startswith("# "), f"Missing document title: docs/{name}"
        markers = re.findall(r"^## (.+)$", content, re.MULTILINE)
        required_markers = ("正式正文", "未决事项", "变更记录")
        assert [marker for marker in markers if marker in required_markers] == list(
            required_markers
        ), f"Missing or out-of-order main sections: docs/{name}"
        metadata = content.split("## 正式正文", 1)[0]
        fields = re.findall(r"^(?:- )?(?:\*\*)?([^：:\n*]+)(?:\*\*)?[：:]", metadata, re.MULTILINE)
        assert [field for field in fields if field in CORE_METADATA] == list(
            CORE_METADATA
        ), f"Missing or out-of-order metadata: docs/{name}"
        assert f"DOC-{index:02d}" in metadata, f"Incorrect document ID: docs/{name}"
        if name in FIXED_SECTIONS:
            expected = FIXED_SECTIONS[name]
            headings = re.findall(r"^#{2,6} (?:\d+\. )?(.+)$", content, re.MULTILINE)
            assert tuple(title for title in headings if title in expected) == expected, (
                f"Missing or out-of-order fixed sections: docs/{name}"
            )
        for match in re.finditer(r"\[[^\]\n]*\]\(([^\s)]+)\)", content):
            target = urlsplit(match.group(1))
            if target.scheme or target.netloc or not target.path:
                continue
            path = source.parent / unquote(target.path)
            assert path.exists(), f"Broken relative link in docs/{name}: {target.path}"
    check_numbered("docs/ISSUES-REGISTRY.md", "TASK", 21)
    for prefix, count in (("REQ", 28), ("NFR", 12)):
        path = "docs/REQUIREMENTS-TRACEABILITY.md"
        check_numbered(path, prefix, count)
        for identity, line in rows(path, prefix):
            assert len(line.strip("|").split("|")) == 17, (
                f"{path}: incorrect field count for {identity}"
            )
    audit = read("docs/PREPARATION-HANDOVER.md")
    items = re.findall(r"^\| (\d{2}) \|", audit, re.MULTILINE)
    assert items == [f"{i:02d}" for i in range(1, 25)], "Preparation audit must retain all 24 items"


def check_traceability(req_ids, test_ids, task_ids, gate_ids):
    expected = [f"REQ-{i:03d}" for i in range(1, 29)]
    actual = {}
    for line in read("docs/10-traceability.md").splitlines():
        if not re.match(r"^\|\s*I-\d{3}\s*\|\s*REQ-\d{3}\s*\|", line):
            continue
        fields = [x.strip() for x in line.strip("|").split("|")]
        assert len(fields) == 6, f"Traceability column mismatch: {line}"
        source, req, module, tasks, tests, gates = fields
        assert req not in actual, f"Duplicate traceability row for {req}"
        assert req in req_ids and tests == "TEST-" + req[-3:], f"{req}: bad REQ/TEST link"
        linked_tasks = set(re.findall(r"\bTASK-\d{3}\b", tasks))
        assert linked_tasks, f"{req}: missing task"
        assert linked_tasks <= task_ids, f"{req}: unknown task(s) {linked_tasks-task_ids}"
        gate_tokens = set(re.findall(r"\bGATE-\d{3}\b", gates))
        for start, end in re.findall(r"\bGATE-(\d{3})\.\.(\d{3})\b", gates):
            lo, hi = int(start), int(end)
            assert lo <= hi and 1 <= lo <= hi <= 11, f"{req}: invalid gate range"
            gate_tokens |= {f"GATE-{i:03d}" for i in range(lo, hi+1)}
        assert gate_tokens and gate_tokens <= gate_ids, f"{req}: bad gate reference"
        actual[req] = (source, module)
    assert list(actual) == expected, f"Traceability must map all 28 REQ in order; got {list(actual)}"
    assert test_ids == {"TEST-"+req[-3:] for req in req_ids}


def check_stage_contract():
    required = {
        "docs/13-predevelopment-admission.md": [
            "POC-04A", "POC-04B", "broken", "fixed", "TASK-001",
            "Tampermonkey", "RAR5", "Stable", "ADR-004", "ZIP",
        ],
        "docs/11-readiness.md": [
            "有限工程准入", "TASK-001", "全部开发前置仍未完成",
            "Stable 发布门槛尚未达到",
        ],
        "docs/12-handoff.md": [
            "仅对 TASK-001 开放有条件工程入口",
            "docs/13-predevelopment-admission.md",
        ],
        "docs/adr/ADR-001-application-baseline.md": [
            "有条件工程决策", "TASK-001", "Electron", "TypeScript",
        ],
        "docs/adr/ADR-004-portable-zip.md": ["ADR-004", "REQ-028", "ZIP"],
        "docs/adr/ADR-005-tampermonkey-primary.md": ["ADR-005", "Tampermonkey", "Violentmonkey", "POC-02T"],
    }
    for path, markers in required.items():
        content = read(path)
        for marker in markers:
            assert marker in content, f"{path}: stage/handoff marker missing: {marker}"
    # Final phase-4 handoff must reflect the latest evidence, not historic snapshots.
    current_plan = read("docs/09-development-plan.md")
    current_ready = read("docs/11-readiness.md")
    current_handoff = read("docs/12-handoff.md")
    current_admission = read("docs/13-predevelopment-admission.md")
    live_tm = read("docs/evidence/2026-10-18-tampermonkey-live-browser-qa.md")
    assert "M4：安全恢复及 EXE/RAR 测试" not in current_plan, "Obsolete RAR roadmap"
    assert "M4：安全恢复及 EXE/ZIP 正式产品测试" in current_plan, "ZIP roadmap absent"
    assert "现行 ZIP 格式需验证" not in current_plan, "ZIP toolchain PoC improperly pending"
    assert "POC-02T-LIVE" in current_plan and "TASK-001" in current_plan
    assert "## （4）最终三项收口审查" in current_ready, "Missing final phase-4 review"
    assert "文档一致性复核" in current_ready and "准入结论确认" in current_ready
    assert "（7）交接资料整理" in current_ready
    assert "有条件准入" in current_ready and "Stable 发布门槛尚未达到" in current_ready
    assert "## （4）终局交接收据" in current_handoff, "No future-session handoff"
    assert "TASK-001" in current_handoff, "Handoff must retain the conditional TASK-001 admission"
    # The preparation-era assertion that product source is absent is no longer
    # true once phase-7 Electron sources exist. Check the real repository
    # state, not a frozen historical sentence. This is DOCUMENTATION ONLY;
    # it grants no TEST, GATE, installation or release approval.
    app_main = ROOT / "app/main/index.ts"
    app_preload = ROOT / "app/preload/index.ts"
    if app_main.is_file() and app_preload.is_file():
        assert "（7）" in current_handoff and "Electron" in current_handoff, (
            "Handoff must disclose actual phase-7 Electron development"
        )
        assert "Stable GATE" in current_handoff and "仍未完成" in current_handoff, (
            "Handoff must preserve unfinished Stable gate disclosure"
        )
    else:
        assert any(marker in current_handoff for marker in (
            "当前尚无正式产品代码", "正式产品源码尚未", "产品源码仍未开始"
        )), "Predevelopment handoff must disclose absent product source"
    assert "POC-02T-LIVE" in current_admission and "POC-02T-LIVE" in current_handoff
    assert "GM_getValue" in live_tm and "temporaryScriptMarkerAbsent" in live_tm
    assert "不是 GitHub Actions" in live_tm, "Real-browser evidence overstated as cloud PoC"
    assert "TEST-017/018" in current_handoff, "Future real-manager product gate missing"
    # Verify current ZIP release contract, allowing historical RAR PoC evidence.
    req = read("docs/02-requirements.md")
    tests = read("docs/07-testing.md")
    plan = read("docs/09-development-plan.md")
    release = read("docs/08-release.md")
    matrix = read("docs/10-traceability.md")
    assert "| REQ-028 | 真实 ZIP 便携交付 | I-010 |" in req
    assert "| NFR-011 | 可携性 | ZIP 解压" in req
    assert "| TEST-028 | REQ-028 |" in tests and "真实 ZIP" in tests
    assert "| TASK-020 | 真实 ZIP 便携发行 | REQ-028 |" in plan
    assert "| GATE-009 | 便携运行 | REQ-028 | 真实 ZIP" in release
    assert "Userscript-Auto-Healer-vX.Y.Z-Portable.zip" in release
    assert "| I-010 | REQ-028 |" in matrix
    for line in release.splitlines():
        if line.startswith("| GATE-009 |") or line.startswith("| GATE-011 |"):
            assert "RAR" not in line and "ZIP" in line, "Old RAR contract remains in release gate"
    # Ensure the primary Tampermonkey gate is not erased by future PoC edits.
    req = read("docs/02-requirements.md")
    tests = read("docs/07-testing.md")
    plan = read("docs/09-development-plan.md")
    release = read("docs/08-release.md")
    matrix = read("docs/10-traceability.md")
    assert "I-011" in read("docs/00-intake.md")
    assert "| REQ-017 | 脚本管理器环境预检 | I-011 |" in req
    assert "| REQ-018 | 真实油猴功能验收 | I-011 |" in req
    assert "| I-011 | REQ-017 |" in matrix and "| I-011 | REQ-018 |" in matrix
    assert "POC-02T" in plan and "POC-02T" in read("docs/adr/ADR-005-tampermonkey-primary.md")
    for path, prefix in [
        ("docs/07-testing.md", "| TEST-017 |"),
        ("docs/07-testing.md", "| TEST-018 |"),
        ("docs/09-development-plan.md", "| TASK-007 |"),
        ("docs/08-release.md", "| GATE-004 |"),
        ("docs/08-release.md", "| GATE-005 |"),
    ]:
        line = next((x for x in read(path).splitlines() if x.startswith(prefix)), "")
        assert "Tampermonkey" in line, f"Primary-manager validation missing: {path}/{prefix}"
    assert "not Tampermonkey" in read(".github/workflows/windows-manager-extension-poc.yml")
    handoff = read("docs/12-handoff.md")
    assert "仍是候选技术基线，不是实测最终决定" not in handoff, (
        "Handoff incorrectly contradicts conditional ADR-001 decision"
    )
    # The README can list already released versions. Its current development
    # and release claims must point to the separate authoritative records.
    readme = read("README.md")
    for authority in ("docs/11-readiness.md", "docs/08-release.md"):
        assert f"]({authority})" in readme, f"README must link to {authority}"


def main():
    required = [
        "docs/13-predevelopment-admission.md",
        "docs/adr/ADR-001-application-baseline.md",
        "docs/adr/ADR-002-real-userscript-acceptance.md",
        "docs/adr/ADR-003-windows-dual-package.md",
        "docs/adr/ADR-004-portable-zip.md",
        "docs/adr/ADR-005-tampermonkey-primary.md",
    ]
    for item in required:
        assert (ROOT / item).is_file(), f"Missing required authority: {item}"
    req_ids = check_numbered("docs/02-requirements.md","REQ",28)
    check_numbered("docs/02-requirements.md","NFR",12)
    check_numbered("docs/06-security-risk.md","RISK",13)
    test_ids = check_numbered("docs/07-testing.md","TEST",28)
    task_ids = check_numbered("docs/09-development-plan.md","TASK",21)
    gate_ids = check_numbered("docs/08-release.md","GATE",11)
    references_exist()
    check_traceability(req_ids, test_ids, task_ids, gate_ids)
    check_stage_contract()
    check_core_documents()
    print("PASS: 20 current core documents, ADR index, fixed sections and 24 preparation checks")
    print("PASS: 28 REQ/TEST traceability rows, 21 tasks, 11 gates, local documentation links and staged admission contract")


if __name__ == "__main__":
    main()
