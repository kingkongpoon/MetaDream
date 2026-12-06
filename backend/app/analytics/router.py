from fastapi import APIRouter, HTTPException

from app.analytics import service
from app.analytics.schemas import SiteAnalytics

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/site", response_model=SiteAnalytics)
def site_analytics() -> SiteAnalytics:
    """读取 backend/otel/data/telemetry.json，聚合站点接口与调用链指标。"""
    try:
        return service.get_site_analytics()
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=f"遥测数据解析失败：{exc}") from exc
