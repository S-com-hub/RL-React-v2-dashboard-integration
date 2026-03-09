import { MetaCheckoutModel, MetaModel } from "../client/model/Meta";

export const convertMetaModelToMetaCheckoutModel = (metaModel: MetaModel): MetaCheckoutModel => {
  const videosArray = metaModel.tracks?.map((track) => ({
    id: track.track_id,
    name: track.track_name,
    duration: track.duration.toString(),
  })) || [];

  const roomFields: { [key: string]: string }[] = [];
  metaModel.rooms?.forEach((room) => {
    const fieldName = `room_${room.roomIndex + 1 || ''}`;
    const fieldObject: { [key: string]: string } = { [fieldName]: room.room_name || '' };
    roomFields.push(fieldObject);
  });

  const images: { value?: string }[] = [];

  // Add only one value at a time based on availability
  if (metaModel.hue) {
    images.push({
      value: metaModel.hue,
    });
  } else if (metaModel.theme) {
    images.push({
      value: metaModel.theme,
    });
  }

  let mlsFields: { [key: string]: string }[] = [];

  if (metaModel.mls) {
    const mlsEntryOption = metaModel.mls.mls_entry_option;

    if (mlsEntryOption === "other") {
      mlsFields = [
        {
          mls_entry_option: mlsEntryOption,
          mls_type: metaModel.mls.mls_type || '',
          mls_upload: metaModel.mls.mls_upload || '',
          mls_other_agent_password: metaModel.mls.mls_other_agent_password || '',
          mls_other_agent_username: metaModel.mls.mls_other_agent_username || '',
        },
      ];
    } else if (mlsEntryOption === "myself") {
      mlsFields = [
        {
          mls_entry_option: mlsEntryOption,
          mls_username: metaModel.mls.mls_username || '',
          mls_password: metaModel.mls.mls_password || '',
          mls_type: metaModel.mls.mls_type || '',
          mls_upload: metaModel.mls.mls_upload || '',
        },
      ];
    }
  }

  let coListerFields: { [key: string]: string }[] = [];

  if (metaModel.co_lister) {
    coListerFields = [
      {
        mls_under_id: metaModel.co_lister.mls_under_id || '',
        mls_under_name: metaModel.co_lister.mls_under_name || '',
      },
    ];
  }
  let publicRemarksFields: { [key: string]: string }[] = [];
  if (metaModel.public_remarks) {
    publicRemarksFields = [
      {
        pr_description: metaModel.public_remarks.pr_description || '',
      },
    ];
  }

  const metaCheckoutModel: MetaCheckoutModel = {
    videos: videosArray,
    images,
    fields: [
      ...roomFields,
      ...(metaModel.name ? [{ community_name: metaModel.name }] : []),
      ...mlsFields,
      ...coListerFields,
      ...publicRemarksFields
    ],
    additionalCost:metaModel?.additionalCost
  };

  return metaCheckoutModel;
}
