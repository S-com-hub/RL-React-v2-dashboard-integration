import * as React from 'react';

interface LayoutProps {
    input:any
    previews:any;
    submitButton:any;
    dropzoneProps:any;
    files:any;
    extra:any;
}
 
const Layout: React.FunctionComponent<LayoutProps> = (
    { input, previews, submitButton, dropzoneProps, files, extra: { maxFiles }}
) => {
    return (
        <div>
          {previews}
    
          <div {...dropzoneProps}>
            {files.length < maxFiles && input}
          </div>
    
          {files.length > 0 && submitButton}
        </div>
      )
}
 
export default Layout;