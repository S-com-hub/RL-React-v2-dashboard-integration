import React, { Component, lazy } from "react";
import { Route, Routes } from "react-router-dom";

const ListingTable = lazy(() => import("../pages/Listings/list"));
const ManageListing = lazy(() => import("../../client/components/ManageListing/./ManageListing"));
const FlyerPreview = lazy(() => import("../../client/components/FlyerPreview/FlyerPreview"))
const BrandedPhotoPreview = lazy(() => import("../../client/components/BrandedPhotoPreview/BrandedPhotoPreview"));

class ListingsContainer extends Component<any, any> {
  render(): JSX.Element {
    return (
      <Routes>
        <Route path="/" element={<ListingTable />} />
        <Route path={'/manage-listing/:id'} element={<ManageListing from={'admin'} />} />
        <Route path={'/flyer-preview'} element={<FlyerPreview from={'admin'} />} />
        <Route path={'/branded-photo-preview'} element={<BrandedPhotoPreview from={'admin'} />} />
      </Routes>
    )
  }
}

export default ListingsContainer;