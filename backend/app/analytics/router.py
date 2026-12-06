from collections.abc import Callable
from typing import TypeVar

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.analytics import logs as logs_service
from app.analytics import metrics as metrics_service
from app.analytics import service
from app.analytics.schemas import SiteAnalytics, SiteLogs, SiteMetrics

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

ModelT = TypeVar("ModelT", bound=BaseModel)


def _respond(factory: Callable[[], ModelT]) -> ModelT:
    try:
        return factory()
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=f"遥测数据解析失败：{exc}") from exc


@router.get("/site", response_model=SiteAnalytics)
def site_analytics() -> SiteAnalytics:
    """读取 backend/otel/data/traces.json，聚合站点接口与调用链指标。"""
    return _respond(service.get_site_analytics)


@router.get("/metrics", response_model=SiteMetrics)
def site_metrics() -> SiteMetrics:
    """读取 backend/otel/data/metrics.json，聚合请求耗时直方图与活跃请求。"""
    return _respond(metrics_service.get_site_metrics)


@router.get("/logs", response_model=SiteLogs)
def site_logs() -> SiteLogs:
    """读取 backend/otel/data/logs.json，返回最近的 OTLP 日志记录。"""
    return _respond(logs_service.get_site_logs)
